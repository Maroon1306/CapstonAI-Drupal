#!/usr/bin/env python3
"""
create_linear_issues.py
Crée des tickets Linear pour les CVE et misconfigurations Trivy détectées.
Déduplication : ne crée pas de ticket si un ticket avec le même titre existe déjà (non annulé/terminé).

Usage:
    python3 create_linear_issues.py --json /tmp/trivy-image.json --image saas-geo-backend --repo saas-geo
    python3 create_linear_issues.py --dockerfile /tmp/trivy-dockerfile.json --repo capston-shopify
"""

import sys
import json
import os
import argparse
import urllib.request
import urllib.error

LINEAR_API_URL = "https://api.linear.app/graphql"
LINEAR_API_KEY = os.environ.get("LINEAR_API_KEY", "")

TEAM_ID = "a2e1347e-772e-4087-a306-ee0f3e1e00db"
ASSIGNEE_ID = "bc37222d-aee4-4e6a-a28e-7c68ea2cf2c0"  # Fabrice PAYET
LABEL_SECURITY = "e30a7d4a-30c2-4ee2-972f-b15702f7a989"  # Security
STATE_TODO = "fb053fec-eb89-47ee-b50c-b698bc28137d"  # Todo
PRIORITY_URGENT = 1  # CRITICAL
PRIORITY_HIGH = 2    # HIGH

# États "fermés" — on ne recrée pas de ticket si déjà dans ces états
CLOSED_STATES = {"Done", "Canceled", "Duplicate"}


def graphql(query, variables=None):
    payload = {"query": query}
    if variables:
        payload["variables"] = variables
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        LINEAR_API_URL,
        data=data,
        headers={
            "Authorization": LINEAR_API_KEY,
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        print(f"Linear API error: {e.code} {e.read()}")
        return None


def ticket_exists(title):
    """Vérifie si un ticket avec ce titre exact existe déjà dans Linear (non fermé)."""
    query = """
    query($filter: IssueFilter) {
        issues(filter: $filter) {
            nodes {
                id
                title
                state { name }
            }
        }
    }
    """
    variables = {
        "filter": {
            "team": {"id": {"eq": TEAM_ID}},
            "title": {"eq": title},
        }
    }
    result = graphql(query, variables)
    if not result:
        return False
    issues = result.get("data", {}).get("issues", {}).get("nodes", [])
    for issue in issues:
        if issue["state"]["name"] not in CLOSED_STATES:
            print(f"  ⏭  Ticket déjà existant : {issue['title']} [{issue['state']['name']}]")
            return True
    return False


def create_ticket(title, description, priority):
    """Crée un ticket Linear."""
    mutation = """
    mutation($input: IssueCreateInput!) {
        issueCreate(input: $input) {
            success
            issue { id identifier title url }
        }
    }
    """
    variables = {
        "input": {
            "teamId": TEAM_ID,
            "title": title,
            "description": description,
            "stateId": STATE_TODO,
            "assigneeId": ASSIGNEE_ID,
            "labelIds": [LABEL_SECURITY],
            "priority": priority,
        }
    }
    result = graphql(mutation, variables)
    if not result:
        return None
    issue = result.get("data", {}).get("issueCreate", {}).get("issue")
    if issue:
        print(f"  ✅ Ticket créé : [{issue['identifier']}] {issue['title']} → {issue['url']}")
    return issue


def process_image_scan(json_path, image_name, repo):
    """Crée des tickets pour les CVE détectées dans une image Docker."""
    try:
        with open(json_path) as f:
            data = json.load(f)
    except Exception as e:
        print(f"Erreur lecture {json_path}: {e}")
        return

    seen = set()
    for result in data.get("Results", []):
        for vuln in result.get("Vulnerabilities", []):
            cve_id = vuln.get("VulnerabilityID", "UNKNOWN")
            pkg = vuln.get("PkgName", "unknown")
            severity = vuln.get("Severity", "UNKNOWN")
            fixed = vuln.get("FixedVersion", "N/A")
            installed = vuln.get("InstalledVersion", "N/A")
            description = vuln.get("Description", "")
            primary_url = vuln.get("PrimaryURL", "")

            if severity not in ("CRITICAL", "HIGH"):
                continue

            key = f"{cve_id}:{pkg}:{repo}"
            if key in seen:
                continue
            seen.add(key)

            title = f"[{severity}] {pkg} {cve_id} — {repo}"

            print(f"\nVérification : {title}")
            if ticket_exists(title):
                continue

            priority = PRIORITY_URGENT if severity == "CRITICAL" else PRIORITY_HIGH
            desc = f"""## {severity} — {cve_id}

**Package** : `{pkg}`
**Version installée** : `{installed}`
**Version corrigée** : `{fixed}`
**Image** : `{image_name}`
**Repo** : `{repo}`

### Description
{description}

### Référence
{primary_url}

### Action requise
Mettre à jour `{pkg}` vers `{fixed}` dans les dépendances du projet.
"""
            create_ticket(title, desc, priority)


def process_dockerfile_scan(json_path, repo):
    """Crée des tickets pour les misconfigurations Dockerfile détectées."""
    try:
        with open(json_path) as f:
            data = json.load(f)
    except Exception as e:
        print(f"Erreur lecture {json_path}: {e}")
        return

    seen = set()
    for result in data.get("Results", []):
        for misconfig in result.get("Misconfigurations", []):
            check_id = misconfig.get("ID", "UNKNOWN")
            severity = misconfig.get("Severity", "UNKNOWN")
            check_title = misconfig.get("Title", "Unknown misconfiguration")
            description = misconfig.get("Description", "")
            resolution = misconfig.get("Resolution", "")
            primary_url = misconfig.get("PrimaryURL", "")

            if severity not in ("CRITICAL", "HIGH"):
                continue

            key = f"{check_id}:{repo}"
            if key in seen:
                continue
            seen.add(key)

            title = f"[DOCKERFILE] {check_id} {check_title} — {repo}"

            print(f"\nVérification : {title}")
            if ticket_exists(title):
                continue

            priority = PRIORITY_URGENT if severity == "CRITICAL" else PRIORITY_HIGH
            desc = f"""## Dockerfile Misconfiguration — {check_id} ({severity})

**Repo** : `{repo}`
**Règle** : `{check_id}` — {check_title}

### Description
{description}

### Résolution recommandée
{resolution}

### Référence
{primary_url}
"""
            create_ticket(title, desc, priority)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", help="Chemin vers le JSON Trivy image scan")
    parser.add_argument("--image", help="Nom de l'image Docker scannée")
    parser.add_argument("--dockerfile", help="Chemin vers le JSON Trivy dockerfile scan")
    parser.add_argument("--repo", required=True, help="Nom du repo (saas-geo, capston-plugins, capston-shopify)")
    args = parser.parse_args()

    if not LINEAR_API_KEY:
        print("❌ LINEAR_API_KEY manquant")
        sys.exit(1)

    if args.json and args.image:
        print(f"\n=== Création tickets CVE pour {args.image} ({args.repo}) ===")
        process_image_scan(args.json, args.image, args.repo)

    if args.dockerfile:
        print(f"\n=== Création tickets Dockerfile pour {args.repo} ===")
        process_dockerfile_scan(args.dockerfile, args.repo)


if __name__ == "__main__":
    main()