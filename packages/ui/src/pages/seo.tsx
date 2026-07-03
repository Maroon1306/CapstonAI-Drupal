import { useState } from "react";
import {
  useMetaTitles,
  useMetaDescriptions,
  useMetaKeywords,
} from "@capston/core";
import type { MetaTitle, MetaDescription, MetaKeyword } from "@capston/types";
import { PageHeader } from "../components/page-header";
import { Tabs } from "../components/tabs";
import { DataTable } from "../components/data-table";
import { formatDate } from "../lib/utils";

const SEO_TABS = [
  { id: "titles", label: "Titles" },
  { id: "descriptions", label: "Descriptions" },
  { id: "keywords", label: "Keywords" },
];

export function SeoPage() {
  const [activeTab, setActiveTab] = useState("titles");
  const { titles, loading: loadingTitles } = useMetaTitles();
  const { descriptions, loading: loadingDescriptions } = useMetaDescriptions();
  const { keywords, loading: loadingKeywords } = useMetaKeywords();

  return (
    <div>
      <PageHeader
        title="SEO Meta Boost"
        description="AI-powered meta title, description, and keyword optimization"
      />

      <Tabs tabs={SEO_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === "titles" && (
        <DataTable<MetaTitle>
          columns={[
            {
              key: "urlPage",
              header: "Page",
              render: (item) => (
                <span className="font-medium">{item.urlPage}</span>
              ),
            },
            {
              key: "oldTitle",
              header: "Original",
              render: (item) => (
                <span className="text-gray-400">{item.oldTitle ?? "-"}</span>
              ),
            },
            {
              key: "newTitle",
              header: "Boosted",
              render: (item) => (
                <span className="font-medium text-green-700">
                  {item.newTitle ?? "-"}
                </span>
              ),
            },
            {
              key: "date",
              header: "Date",
              render: (item) => formatDate(item.createdAt),
              align: "right",
            },
          ]}
          data={titles}
          keyExtractor={(item) => item.id}
          emptyMessage={
            loadingTitles ? "Loading..." : "No titles boosted yet"
          }
        />
      )}

      {activeTab === "descriptions" && (
        <DataTable<MetaDescription>
          columns={[
            {
              key: "urlPage",
              header: "Page",
              render: (item) => (
                <span className="font-medium">{item.urlPage}</span>
              ),
            },
            {
              key: "oldDescription",
              header: "Original",
              render: (item) => (
                <span className="max-w-xs truncate text-gray-400">
                  {item.oldDescription ?? "-"}
                </span>
              ),
            },
            {
              key: "newDescription",
              header: "Boosted",
              render: (item) => (
                <span className="max-w-xs truncate font-medium text-green-700">
                  {item.newDescription ?? "-"}
                </span>
              ),
            },
            {
              key: "date",
              header: "Date",
              render: (item) => formatDate(item.createdAt),
              align: "right",
            },
          ]}
          data={descriptions}
          keyExtractor={(item) => item.id}
          emptyMessage={
            loadingDescriptions
              ? "Loading..."
              : "No descriptions boosted yet"
          }
        />
      )}

      {activeTab === "keywords" && (
        <DataTable<MetaKeyword>
          columns={[
            {
              key: "urlPage",
              header: "Page",
              render: (item) => (
                <span className="font-medium">{item.urlPage}</span>
              ),
            },
            {
              key: "oldKeyword",
              header: "Original",
              render: (item) => (
                <span className="text-gray-400">
                  {item.oldKeyword ?? "-"}
                </span>
              ),
            },
            {
              key: "newKeyword",
              header: "Boosted",
              render: (item) => (
                <span className="font-medium text-green-700">
                  {item.newKeyword ?? "-"}
                </span>
              ),
            },
            {
              key: "date",
              header: "Date",
              render: (item) => formatDate(item.createdAt),
              align: "right",
            },
          ]}
          data={keywords}
          keyExtractor={(item) => item.id}
          emptyMessage={
            loadingKeywords ? "Loading..." : "No keywords boosted yet"
          }
        />
      )}
    </div>
  );
}
