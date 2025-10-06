import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Dropzone from "@/components/dropzone";

import React from 'react'

export default async function Dashboard() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }
  return (
    <div className="flex flex-col justify-center h-auto gap-16 p-8">
      <Dropzone />
      Dashboard
    </div>
  )
}
