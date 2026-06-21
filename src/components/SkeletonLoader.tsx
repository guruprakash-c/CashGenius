import React from "react";

interface SkeletonProps {
  type?: "card" | "chart" | "list" | "table";
  count?: number;
}

export default function SkeletonLoader({ type = "card", count = 1 }: SkeletonProps) {
  const renderItem = (index: number) => {
    switch (type) {
      case "chart":
        return (
          <div key={index} className="neo-border p-6 bg-white neo-shadow rounded-none flex flex-col justify-between h-[320px]">
            <div className="h-6 w-1/3 neo-skeleton rounded-none mb-6"></div>
            <div className="flex items-end justify-between h-[200px] px-4">
              <div className="w-8 neo-skeleton h-[40%]"></div>
              <div className="w-8 neo-skeleton h-[75%]"></div>
              <div className="w-8 neo-skeleton h-[55%]"></div>
              <div className="w-8 neo-skeleton h-[90%]"></div>
              <div className="w-8 neo-skeleton h-[30%]"></div>
              <div className="w-8 neo-skeleton h-[80%]"></div>
            </div>
            <div className="flex justify-between mt-4">
              <div className="h-4 w-12 neo-skeleton"></div>
              <div className="h-4 w-12 neo-skeleton"></div>
              <div className="h-4 w-12 neo-skeleton"></div>
              <div className="h-4 w-12 neo-skeleton"></div>
            </div>
          </div>
        );
      case "list":
        return (
          <div key={index} className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="neo-border-thin p-4 bg-white neo-shadow-sm rounded-none flex justify-between items-center">
                <div className="flex flex-col gap-2 w-2/3">
                  <div className="h-5 w-1/2 neo-skeleton"></div>
                  <div className="h-4 w-1/3 neo-skeleton"></div>
                </div>
                <div className="h-8 w-24 neo-skeleton"></div>
              </div>
            ))}
          </div>
        );
      case "table":
        return (
          <div key={index} className="neo-border p-4 bg-white neo-shadow rounded-none">
            <div className="flex gap-4 border-b-2 border-black pb-3 mb-3">
              <div className="h-5 w-1/4 neo-skeleton"></div>
              <div className="h-5 w-1/4 neo-skeleton"></div>
              <div className="h-5 w-1/4 neo-skeleton"></div>
              <div className="h-5 w-1/4 neo-skeleton"></div>
            </div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4 py-2 border-b border-gray-200">
                <div className="h-4 w-1/4 neo-skeleton"></div>
                <div className="h-4 w-1/4 neo-skeleton"></div>
                <div className="h-4 w-1/4 neo-skeleton"></div>
                <div className="h-4 w-1/4 neo-skeleton"></div>
              </div>
            ))}
          </div>
        );
      case "card":
      default:
        return (
          <div key={index} className="neo-border p-6 bg-white neo-shadow rounded-none flex flex-col gap-4">
            <div className="h-6 w-3/4 neo-skeleton"></div>
            <div className="h-10 w-1/3 neo-skeleton"></div>
            <div className="h-4 w-full neo-skeleton"></div>
            <div className="h-4 w-2/3 neo-skeleton"></div>
          </div>
        );
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {Array.from({ length: count }).map((_, i) => renderItem(i))}
    </div>
  );
}
