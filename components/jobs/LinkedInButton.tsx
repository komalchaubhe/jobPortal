"use client"

import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"

interface LinkedInButtonProps {
  url: string
}

export function LinkedInButton({ url }: LinkedInButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={() => window.open(url, "_blank")}
      className="w-full sm:w-auto"
    >
      <ExternalLink className="mr-2 h-4 w-4" />
      View on LinkedIn
    </Button>
  )
}

