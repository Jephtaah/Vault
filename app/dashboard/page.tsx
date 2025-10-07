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
     <div className="flex flex-col justify-center h-auto gap-16 p-8">
      <h1 className="text-2xl font-bold">Your Files</h1>
     </div>
    </div>
  )
}
