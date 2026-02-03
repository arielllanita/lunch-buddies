"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Props for the JsonViewer component
 */
type JsonViewerProps = {
  /** The data to display (can be any JSON-serializable value) */
  data: unknown;
  /** Optional property name/key to display before the value */
  name?: string;
  /** Current nesting level (used for indentation, defaults to 0) */
  level?: number;
  /** Whether this node should be expanded by default (defaults to true for first 2 levels) */
  defaultExpanded?: boolean;
};

/**
 * Recursive component that renders JSON data in an expandable/collapsible tree structure.
 *
 * Features:
 * - Click to expand/collapse objects and arrays
 * - Color-coded value types (strings, numbers, booleans, null, Date, etc.)
 * - Visual hierarchy with indentation and connecting lines
 * - Dark mode support
 * - Smart default expansion (first 2 levels expanded by default)
 * - Special handling for Date objects with readable formatting
 *
 * @example
 * ```tsx
 * const data = { name: "John", age: 30, createdAt: new Date() };
 * <JsonViewer data={data} />
 * ```
 */
export function JsonViewer({
  data,
  name,
  level = 0,
  defaultExpanded = level < 2,
}: JsonViewerProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const indent = level * 16;

  // Handle null values
  if (data === null) {
    return (
      <div className="flex items-center gap-2" style={{ paddingLeft: `${indent}px` }}>
        {name && <span className="text-blue-600 font-medium">{name}:</span>}
        <span className="text-purple-600">null</span>
      </div>
    );
  }

  // Handle undefined values
  if (data === undefined) {
    return (
      <div className="flex items-center gap-2" style={{ paddingLeft: `${indent}px` }}>
        {name && <span className="text-blue-600 font-medium">{name}:</span>}
        <span className="text-gray-500 italic">undefined</span>
      </div>
    );
  }

  // Handle string values
  if (typeof data === "string") {
    return (
      <div className="flex items-center gap-2" style={{ paddingLeft: `${indent}px` }}>
        {name && <span className="text-blue-600 font-medium">{name}:</span>}
        <span className="text-green-600">&quot;{data}&quot;</span>
      </div>
    );
  }

  // Handle number and boolean values
  if (typeof data === "number" || typeof data === "boolean") {
    return (
      <div className="flex items-center gap-2" style={{ paddingLeft: `${indent}px` }}>
        {name && <span className="text-blue-600 font-medium">{name}:</span>}
        <span className="text-orange-600">{String(data)}</span>
      </div>
    );
  }

  // Handle Date objects
  if (data instanceof Date) {
    const dateStr = data.toISOString();
    const localDateStr = data.toLocaleString();
    const isValidDate = !isNaN(data.getTime());
    
    return (
      <div className="flex items-center gap-2 flex-wrap" style={{ paddingLeft: `${indent}px` }}>
        {name && <span className="text-blue-600 font-medium">{name}:</span>}
        <span className="text-cyan-600 dark:text-cyan-400 font-medium">
          {isValidDate ? (
            <>
              <span className="font-semibold">Date</span>
              <span className="ml-2 text-cyan-700 dark:text-cyan-300">
                ({localDateStr})
              </span>
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                {dateStr}
              </span>
            </>
          ) : (
            <span className="text-red-600">Invalid Date</span>
          )}
        </span>
      </div>
    );
  }

  // Handle arrays
  if (Array.isArray(data)) {
    return (
      <div>
        <button
          onClick={handleToggle}
          className="flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded px-1 -ml-1 transition-colors"
          style={{ paddingLeft: `${indent}px` }}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `Collapse array ${name || ""}` : `Expand array ${name || ""}`}
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
          {name && <span className="text-blue-600 font-medium">{name}:</span>}
          <span className="text-gray-600 dark:text-gray-400">
            [{data.length} {data.length === 1 ? "item" : "items"}]
          </span>
        </button>
        {isExpanded && (
          <div className="ml-2 border-l-2 border-gray-200 dark:border-gray-700">
            {data.map((item, index) => (
              <JsonViewer
                key={index}
                data={item}
                name={String(index)}
                level={level + 1}
                defaultExpanded={false}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Handle objects
  if (typeof data === "object") {
    const entries = Object.entries(data);
    return (
      <div>
        <button
          onClick={handleToggle}
          className="flex items-center gap-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded px-1 -ml-1 transition-colors"
          style={{ paddingLeft: `${indent}px` }}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? `Collapse object ${name || ""}` : `Expand object ${name || ""}`}
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
          {name && <span className="text-blue-600 font-medium">{name}:</span>}
          <span className="text-gray-600 dark:text-gray-400">
            {"{"}
            {entries.length} {entries.length === 1 ? "key" : "keys"}
            {"}"}
          </span>
        </button>
        {isExpanded && (
          <div className="ml-2 border-l-2 border-gray-200 dark:border-gray-700">
            {entries.map(([key, value]) => (
              <JsonViewer
                key={key}
                data={value}
                name={key}
                level={level + 1}
                defaultExpanded={false}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Fallback for any other types
  return (
    <div className="flex items-center gap-2" style={{ paddingLeft: `${indent}px` }}>
      {name && <span className="text-blue-600 font-medium">{name}:</span>}
      <span className="text-gray-600">{String(data)}</span>
    </div>
  );
}

/**
 * Props for the JsonViewerContainer component
 */
type JsonViewerContainerProps = {
  /** The data to display (can be any JSON-serializable value) */
  data: unknown;
  /** Optional title to display above the JSON viewer */
  title?: string;
  /** Additional CSS classes to apply to the container */
  className?: string;
};

/**
 * Container component that wraps JsonViewer with a styled border and optional title.
 * This is the recommended way to use JsonViewer in most cases.
 *
 * @example
 * ```tsx
 * const orders = await fetchOrders();
 * <JsonViewerContainer data={orders} title="Orders Data" />
 * ```
 *
 * @example
 * ```tsx
 * // Without title
 * <JsonViewerContainer data={userData} className="max-h-96" />
 * ```
 */
export function JsonViewerContainer({
  data,
  title,
  className,
}: JsonViewerContainerProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4 overflow-auto",
        className
      )}
    >
      {title && (
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">
          {title}
        </h3>
      )}
      <div className="font-mono text-sm">
        <JsonViewer data={data} defaultExpanded={true} />
      </div>
    </div>
  );
}
