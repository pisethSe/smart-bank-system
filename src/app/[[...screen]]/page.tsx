import { Suspense } from "react";
import { notFound } from "next/navigation";
import App from "@/components/App";
export default async function Page({
  params,
}: {
  params: Promise<{ screen?: string[] }>;
}) {
  const path = "/" + ((await params).screen || []).join("/");
  if (
    ![
      "/",
      "/login",
      "/register",
      "/recover",
      "/overview",
      "/accounts",
      "/transactions",
      "/transfer",
      "/investor",
      "/profile",
    ].includes(path)
  )
    notFound();
  return (
    <Suspense>
      <App path={path} />
    </Suspense>
  );
}
