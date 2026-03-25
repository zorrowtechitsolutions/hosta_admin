// "use client"

// import { Menu } from "lucide-react"
// import { Button } from "@/components/ui/button"
// import { ModeToggle } from "./Mode-toggle"
// import { UserNav } from "./User-nav"
// import { NotificationsPopover } from "./Notifications-popover"

// export function TopNavbar({ onMenuClick }) {
//   return (
//     <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 shadow-sm">
//       <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
//         <Menu className="h-5 w-5" />
//         <span className="sr-only">Toggle Menu</span>
//       </Button>
//       <div className="ml-auto flex items-center gap-2">
//         <NotificationsPopover />
//         <ModeToggle />
//         <UserNav />
//       </div>
//     </header>
//   )
// }

"use client"

import { useState, useEffect } from "react"
import { Menu, Maximize2, Minimize2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "./Mode-toggle"
import { UserNav } from "./User-nav"
import { NotificationsPopover } from "./Notifications-popover"

export function TopNavbar({ onMenuClick }) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Handle fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 shadow-sm">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle Menu</span>
      </Button>
      
      <div className="flex-1" />
      
      <div className="ml-auto flex items-center gap-2">
        {/* Fullscreen Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
          <span className="sr-only">
            {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          </span>
        </Button>

        <NotificationsPopover />
        <ModeToggle />
        <UserNav />
      </div>
    </header>
  )
}