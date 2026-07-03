import { useState, useEffect, useMemo, useCallback } from "react";
import type { CockpitItem } from "@capston/types";
import { BoostStatus, CockpitFilter, CockpitTab } from "@capston/types";
import { mockCockpitData } from "../mock/cockpit-data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";
import {
  mapTitlesToCockpitItems,
  mapDescriptionsToCockpitItems,
  mapKeywordsToCockpitItems,
  mapAltImagesToCockpitItems,
  mapConversionImagesToCockpitItems,
  mapJsonLdToCockpitItems, // <-- import du nouveau mapper
} from "./cockpit-mappers";

const filterToStatusMap: Record<CockpitFilter, BoostStatus | null> = {
  [CockpitFilter.All]: null,
  [CockpitFilter.Boosted]: BoostStatus.Boosted,
  [CockpitFilter.NotBoosted]: BoostStatus.NotBoosted,
  [CockpitFilter.Applied]: BoostStatus.Applied,
  [CockpitFilter.Pending]: BoostStatus.Pending,
};

export function useCockpit(tab: CockpitTab) {
  const [items, setItems] = useState<CockpitItem[]>([]);
  const [filter, setFilter] = useState<CockpitFilter>(CockpitFilter.All);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [processingItems, setProcessingItems] = useState<Set<string>>(new Set());
  const [processingBatch, setProcessingBatch] = useState(false);
  const [processingItemId, setProcessingItemId] = useState<string | null>(null);

  const client = useApiClient();
  const endpoints = useMemo(
    () => (client ? createEndpoints(client) : null),
    [client]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      let data: CockpitItem[] = [];

      if (siteUrl) {
        const baseUrl = siteUrl.replace(/\/$/, "");
        
        switch (tab) {
          case CockpitTab.Titles:
            const titlesRes = await fetch(`${baseUrl}/admin/capston/api/titles`);
            const titles = await titlesRes.json();
            data = mapTitlesToCockpitItems(titles);
            break;
          case CockpitTab.Descriptions:
            const descRes = await fetch(`${baseUrl}/admin/capston/api/descriptions`);
            const descriptions = await descRes.json();
            data = mapDescriptionsToCockpitItems(descriptions);
            break;
          case CockpitTab.Keywords:
            const kwRes = await fetch(`${baseUrl}/admin/capston/api/keywords`);
            const keywords = await kwRes.json();
            data = mapKeywordsToCockpitItems(keywords);
            break;
          case CockpitTab.Alt:
            const altRes = await fetch(`${baseUrl}/admin/capston/api/alt-images`);
            const altImages = await altRes.json();
            data = mapAltImagesToCockpitItems(altImages);
            break;
          case CockpitTab.Webp:
            const webpRes = await fetch(`${baseUrl}/admin/capston/api/converted-images`);
            const webpImages = await webpRes.json();
            data = mapConversionImagesToCockpitItems(webpImages);
            break;
          // --- NOUVEAU : chargement JSON‑LD ---
          case CockpitTab.JsonLd:
            const jsonLdRes = await fetch(`${baseUrl}/admin/capston/api/jsonld`);
            const jsonLdData = await jsonLdRes.json();
            data = mapJsonLdToCockpitItems(jsonLdData);
            break;
        }
      }

      setItems(data);
    } catch (error) {
      console.error("Failed to load data:", error);
      setItems(mockCockpitData[tab] ?? []);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadData();
  }, [loadData, tab]);

  const getCsrfToken = () => {
    return (window as any).drupalSettings?.capston?.csrfToken || '';
  };

  const updateItemStatus = useCallback((id: string, status: BoostStatus, suggestedValue?: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { 
        ...item, 
        status, 
        suggestedValue: suggestedValue !== undefined ? suggestedValue : item.suggestedValue
      } : item
    ));
  }, []);

  // === BOOST INDIVIDUEL ===
  const generate = useCallback(async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    if (processingItemId && processingItemId !== id) return;
    if (processingBatch) return;
    setProcessingItemId(id);
    setProcessingItems(prev => new Set(prev).add(id));

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();
      
      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/boost/title';
          payload = {
            idPage: item.idPage,
            currentTitle: item.originalValue || '',
            url: item.urlPage,
            pageType: 'node'
          };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/boost/description';
          payload = {
            idPage: item.idPage,
            currentDescription: item.originalValue || '',
            url: item.urlPage,
            pageType: 'node'
          };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/boost/keyword';
          payload = {
            idPage: item.idPage,
            currentKeyword: item.originalValue || '',
            url: item.urlPage,
            pageType: 'node'
          };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/boost/alt';
          payload = {
            idPage: item.idPage,
            idImage: parseInt(id.replace('a', '')),
            currentAlt: item.originalValue || '',
            imageUrl: item.imageUrl,
            pageUrl: item.urlPage || ''
          };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/boost/webp';
          payload = {
            idPage: item.idPage,
            idImage: parseInt(id.replace('w', '')),
            imageUrl: item.imageUrl,
            pageUrl: item.urlPage || ''
          };
          break;
        // --- NOUVEAU : génération JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/boost/jsonld';
          payload = {
            idPage: item.idPage,
            currentJsonLd: item.originalValue || '',
            url: item.urlPage,
            pageType: 'node'
          };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        updateItemStatus(id, BoostStatus.Boosted, result.suggestedValue || result.webpUrl);
      } else {
        console.error('Boost failed:', result.error);
      }
    } catch (error) {
      console.error('Boost error:', error);
    } finally {
      setProcessingItems(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setProcessingItemId(null);
    }
  }, [items, tab, processingItems, updateItemStatus, processingItemId, processingBatch]);

  // === APPLY INDIVIDUEL ===
  const apply = useCallback(async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item || !item.suggestedValue) return;

    if (processingItems.has(id)) return;
    setProcessingItemId(id);
    setProcessingItems(prev => new Set(prev).add(id));

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();

      if (tab === CockpitTab.Webp) {
        const confirmMsg = "Conversion WebP : cette opération est irréversible et supprimera l'image JPEG d'origine. Continuer ?";
        const ok = window.confirm(confirmMsg);
        if (!ok) {
          setProcessingItems(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          setProcessingItemId(null);
          return;
        }
      }

      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/apply/title';
          payload = { idPage: item.idPage, value: item.suggestedValue };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/apply/description';
          payload = { idPage: item.idPage, value: item.suggestedValue };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/apply/keyword';
          payload = { idPage: item.idPage, value: item.suggestedValue };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/apply/alt';
          payload = { 
            idImage: parseInt(id.replace('a', '')), 
            value: item.suggestedValue 
          };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/apply/webp';
          payload = { 
            idImage: parseInt(id.replace('w', '')), 
            webpUrl: item.suggestedValue 
          };
          break;
        // --- NOUVEAU : application JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/apply/jsonld';
          payload = { idPage: item.idPage, value: item.suggestedValue };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        updateItemStatus(id, BoostStatus.Applied);
      } else {
        console.error('Apply failed:', result.error);
      }
    } catch (error) {
      console.error('Apply error:', error);
    } finally {
      setProcessingItems(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setProcessingItemId(null);
    }
  }, [items, tab, processingItems, updateItemStatus]);

  // === UNAPPLY INDIVIDUEL ===
  const unapply = useCallback(async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    if (processingItems.has(id)) return;
    setProcessingItemId(id);
    setProcessingItems(prev => new Set(prev).add(id));

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();

      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/unapply/title';
          payload = { idPage: item.idPage, originalValue: item.originalValue };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/unapply/description';
          payload = { idPage: item.idPage, originalValue: item.originalValue };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/unapply/keyword';
          payload = { idPage: item.idPage, originalValue: item.originalValue };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/unapply/alt';
          payload = { 
            idImage: parseInt(id.replace('a', '')), 
            originalValue: item.originalValue 
          };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/unapply/webp';
          payload = { idImage: parseInt(id.replace('w', '')) };
          break;
        // --- NOUVEAU : désapplication JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/unapply/jsonld';
          payload = { idPage: item.idPage, originalValue: item.originalValue };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        updateItemStatus(id, BoostStatus.Boosted);
      } else {
        console.error('Unapply failed:', result.error);
      }
    } catch (error) {
      console.error('Unapply error:', error);
    } finally {
      setProcessingItems(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setProcessingItemId(null);
    }
  }, [items, tab, processingItems, updateItemStatus]);

  // === BOOST MULTIPLE ===
  const generateSelected = useCallback(async () => {
    const selectedItems = items.filter(i => selectedIds.has(i.id));
    if (selectedItems.length === 0) return;

    if (processingItemId) return;
    setProcessingBatch(true);
    setProcessingItemId('batch');

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();
      
      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/boost/title/multiple';
          payload = { pages: selectedItems.map(i => ({
            idPage: i.idPage,
            currentTitle: i.originalValue || '',
            url: i.urlPage
          })) };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/boost/description/multiple';
          payload = { pages: selectedItems.map(i => ({
            idPage: i.idPage,
            currentDescription: i.originalValue || '',
            url: i.urlPage
          })) };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/boost/keyword/multiple';
          payload = { pages: selectedItems.map(i => ({
            idPage: i.idPage,
            currentKeyword: i.originalValue || '',
            url: i.urlPage
          })) };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/boost/alt/multiple';
          payload = { images: selectedItems.map(i => ({
            idPage: i.idPage,
            idImage: parseInt(i.id.replace('a', '')),
            currentAlt: i.originalValue || '',
            imageUrl: i.imageUrl,
            pageUrl: i.urlPage || ''
          })) };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/boost/webp/multiple';
          payload = { images: selectedItems.map(i => ({
            idPage: i.idPage,
            idImage: parseInt(i.id.replace('w', '')),
            imageUrl: i.imageUrl,
            pageUrl: i.urlPage || ''
          })) };
          break;
        // --- NOUVEAU : génération multiple JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/boost/jsonld/multiple';
          payload = { pages: selectedItems.map(i => ({
            idPage: i.idPage,
            currentJsonLd: i.originalValue || '',
            url: i.urlPage
          })) };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        await loadData();
        setSelectedIds(new Set());
      }
    } catch (error) {
      console.error('Multiple boost error:', error);
    } finally {
      setProcessingBatch(false);
      setProcessingItemId(null);
    }
  }, [items, selectedIds, tab, loadData, processingItemId]);

  // === APPLY MULTIPLE ===
  const applySelected = useCallback(async () => {
    const selectedItems = items.filter(i => selectedIds.has(i.id) && i.suggestedValue);
    if (selectedItems.length === 0) return;

    if (processingItemId) return;
    setProcessingBatch(true);
    setProcessingItemId('batch');

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();
      
      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/apply/title/multiple';
          payload = { items: selectedItems.map(i => ({
            idPage: i.idPage,
            value: i.suggestedValue
          })) };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/apply/description/multiple';
          payload = { items: selectedItems.map(i => ({
            idPage: i.idPage,
            value: i.suggestedValue
          })) };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/apply/keyword/multiple';
          payload = { items: selectedItems.map(i => ({
            idPage: i.idPage,
            value: i.suggestedValue
          })) };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/apply/alt/multiple';
          payload = { items: selectedItems.map(i => ({
            idImage: parseInt(i.id.replace('a', '')),
            value: i.suggestedValue
          })) };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/apply/webp/multiple';
          payload = { items: selectedItems.map(i => ({
            idImage: parseInt(i.id.replace('w', '')),
            webpUrl: i.suggestedValue
          })) };
          break;
        // --- NOUVEAU : application multiple JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/apply/jsonld/multiple';
          payload = { items: selectedItems.map(i => ({
            idPage: i.idPage,
            value: i.suggestedValue
          })) };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        await loadData();
        setSelectedIds(new Set());
      }
    } catch (error) {
      console.error('Multiple apply error:', error);
    } finally {
      setProcessingBatch(false);
      setProcessingItemId(null);
    }
  }, [items, selectedIds, tab, loadData, processingItemId]);

  // === UNAPPLY MULTIPLE ===
  const unapplySelected = useCallback(async () => {
    const selectedItems = items.filter(i => selectedIds.has(i.id));
    if (selectedItems.length === 0) return;

    if (processingItemId) return;
    setProcessingBatch(true);
    setProcessingItemId('batch');

    try {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      const csrfToken = getCsrfToken();
      
      let endpoint = '';
      let payload: any = {};

      switch (tab) {
        case CockpitTab.Titles:
          endpoint = '/admin/capston/api/unapply/title/multiple';
          payload = { items: selectedItems.map(i => ({ idPage: i.idPage, originalValue: i.originalValue })) };
          break;
        case CockpitTab.Descriptions:
          endpoint = '/admin/capston/api/unapply/description/multiple';
          payload = { items: selectedItems.map(i => ({ idPage: i.idPage, originalValue: i.originalValue })) };
          break;
        case CockpitTab.Keywords:
          endpoint = '/admin/capston/api/unapply/keyword/multiple';
          payload = { items: selectedItems.map(i => ({ idPage: i.idPage, originalValue: i.originalValue })) };
          break;
        case CockpitTab.Alt:
          endpoint = '/admin/capston/api/unapply/alt/multiple';
          payload = { items: selectedItems.map(i => ({ 
            idImage: parseInt(i.id.replace('a', '')), 
            originalValue: i.originalValue 
          })) };
          break;
        case CockpitTab.Webp:
          endpoint = '/admin/capston/api/unapply/webp/multiple';
          payload = { items: selectedItems.map(i => ({ 
            idImage: parseInt(i.id.replace('w', ''))
          })) };
          break;
        // --- NOUVEAU : désapplication multiple JSON‑LD ---
        case CockpitTab.JsonLd:
          endpoint = '/admin/capston/api/unapply/jsonld/multiple';
          payload = { items: selectedItems.map(i => ({ idPage: i.idPage, originalValue: i.originalValue })) };
          break;
      }

      const response = await fetch(`${siteUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        await loadData();
        setSelectedIds(new Set());
      }
    } catch (error) {
      console.error('Multiple unapply error:', error);
    } finally {
      setProcessingBatch(false);
      setProcessingItemId(null);
    }
  }, [items, selectedIds, tab, loadData, processingItemId]);

  const editSuggestion = useCallback((id: string, value: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, suggestedValue: value } : item
    ));
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds(prev => {
      if (prev.size === items.length) return new Set();
      return new Set(items.map(item => item.id));
    });
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filter === CockpitFilter.All) return items;
    
    const targetStatus = filterToStatusMap[filter];
    if (targetStatus === null) return items;
    
    return items.filter(item => item.status === targetStatus);
  }, [items, filter]);

  const isProcessing = loading || processingBatch;

  return {
    items: filteredItems,
    filter,
    setFilter,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    processingItemId,
    actions: {
      generate,
      apply,
      unapply,
      editSuggestion,
      generateSelected,
      applySelected,
      unapplySelected,
    },
    loading: isProcessing,
    processingItems,
  };
}