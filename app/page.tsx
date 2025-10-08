import "@/app/globals.css";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { SignUpButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-auto gap-16 p-16">
      <div className="flex flex-col items-center justify-center gap-8 w-3/4">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-4xl font-extrabold text-center">
            Secure File Vault
          </h1>
          <p className="text-lg text-muted-foreground text-center">
            Keep your files, passwords, and notes in one safe place. 
            Only you can see or open them—nobody else has access. 
            Your stuff stays private and protected here.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-2">
            <Button variant="default" className="self-start" asChild>
            <SignUpButton fallbackRedirectUrl="/dashboard" mode="modal">
              Get Started
            </SignUpButton>
            </Button>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center w-full max-w-[1200px]">
        <Image
          src="/images/vault.png"
          alt="Dashboard Analytics"
          className="w-full h-auto object-cover rounded-lg"
          width={1200}
          height={800}
        />
      </div>
    </div>
  );
}
