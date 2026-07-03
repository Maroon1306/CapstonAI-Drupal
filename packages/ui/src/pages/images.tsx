import { useState } from "react";
import { useAltImages, useConversionImages } from "@capston/core";
import type { AltImage, ConversionImage } from "@capston/types";
import { PageHeader } from "../components/page-header";
import { Tabs } from "../components/tabs";
import { DataTable } from "../components/data-table";
import { formatBytes, formatDate } from "../lib/utils";

const IMAGE_TABS = [
  { id: "alt", label: "Alt Text" },
  { id: "conversion", label: "WebP Conversion" },
];

export function ImagesPage() {
  const [activeTab, setActiveTab] = useState("alt");
  const { images: altImages, loading: loadingAlt } = useAltImages();
  const { images: conversionImages, loading: loadingConversion } =
    useConversionImages();

  return (
    <div>
      <PageHeader
        title="Image Optimization"
        description="AI-generated alt text and WebP conversion"
      />

      <Tabs
        tabs={IMAGE_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === "alt" && (
        <DataTable<AltImage>
          columns={[
            {
              key: "urlPage",
              header: "Page",
              render: (item) => (
                <span className="font-medium">{item.urlPage}</span>
              ),
            },
            {
              key: "oldAlt",
              header: "Original Alt",
              render: (item) => (
                <span className="text-gray-400">
                  {item.oldAltImage || "(empty)"}
                </span>
              ),
            },
            {
              key: "newAlt",
              header: "Boosted Alt",
              render: (item) => (
                <span className="max-w-xs truncate font-medium text-green-700">
                  {item.newAltImage ?? "-"}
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
          data={altImages}
          keyExtractor={(item) => item.id}
          emptyMessage={
            loadingAlt ? "Loading..." : "No alt images boosted yet"
          }
        />
      )}

      {activeTab === "conversion" && (
        <DataTable<ConversionImage>
          columns={[
            {
              key: "oldPath",
              header: "Original",
              render: (item) => (
                <span className="font-medium">{item.oldPath}</span>
              ),
            },
            {
              key: "newPath",
              header: "WebP",
              render: (item) => (
                <span className="font-medium text-green-700">
                  {item.newPath}
                </span>
              ),
            },
            {
              key: "savings",
              header: "Savings",
              render: (item) => {
                if (!item.originalSize || !item.compressedSize) return "-";
                const saved = item.originalSize - item.compressedSize;
                const percent = Math.round(
                  (saved / item.originalSize) * 100
                );
                return (
                  <span className="font-medium text-green-700">
                    -{percent}% ({formatBytes(saved)})
                  </span>
                );
              },
              align: "right",
            },
            {
              key: "date",
              header: "Date",
              render: (item) => formatDate(item.createdAt),
              align: "right",
            },
          ]}
          data={conversionImages}
          keyExtractor={(item) => item.id}
          emptyMessage={
            loadingConversion ? "Loading..." : "No images converted yet"
          }
        />
      )}
    </div>
  );
}
