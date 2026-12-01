"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { api } from "@songup/backend/convex/_generated/api"
import type { Id } from "@songup/backend/convex/_generated/dataModel"
import { Button } from "@songup/ui/components/button"
import { ScrollArea } from "@songup/ui/components/scroll-area"
import { useMutation, useQuery } from "convex/react"
import { ListStartIcon, Trash2Icon } from "lucide-react"
import { ImageWithFallback } from "../image-with-fallback"

// Show enough songs that a guest finds their own song in a busy room.
// User-added songs sort before fallback songs, so the hidden tail is mostly fallback songs.
const MAX_VISIBLE_SONGS = 50

export function Queue({ roomId }: { roomId: Id<"rooms"> }) {
    const room = useQuery(api.rooms.getRoom, {
        roomId,
    })

    const queue = useQuery(api.rooms.getQueue, {
        roomId,
        numItems: MAX_VISIBLE_SONGS,
    })

    const queueLength = useQuery(api.rooms.getQueueLength, {
        roomId,
    })

    const hiddenSongs =
        queue && queueLength !== undefined ? queueLength - queue.length : 0

    const user = useQuery(api.auth.getCurrentUser)

    const isHostAndPro =
        room?.proStatus === "active" && room?.host === user?._id

    const playQueuedSongNext = useMutation(
        api.rooms.controls.playQueuedSongNext,
    )

    const deleteSong = useMutation(api.rooms.controls.deleteSong)

    const [animationParent] = useAutoAnimate()

    return (
        <ScrollArea className="h-full max-h-[40vh] grow overflow-y-auto rounded-lg border border-white/20 bg-white/10 p-3 shadow-md backdrop-blur-lg">
            <ul ref={animationParent} className="space-y-4">
                {queue === undefined ? (
                    <p className="text-center">Loading queue...</p>
                ) : queue.length > 0 ? (
                    queue.map((song, index) => (
                        <li key={song._id}>
                            <div className="group relative flex items-center justify-between space-x-4 rounded-lg border border-white/20 bg-white/10 p-3 shadow-md transition-all">
                                <ImageWithFallback
                                    src={`https://i.ytimg.com/vi_webp/${song.videoId}/mqdefault.webp`}
                                    width={128}
                                    height={128}
                                    alt={`${song.title}`}
                                    className="aspect-video h-12 rounded-lg border border-white/20 object-cover md:h-20"
                                    unoptimized
                                />
                                <div className="w-full">
                                    <h4 className="text-md font-semibold text-shadow-md sm:text-lg md:text-xl">
                                        {song.title}
                                    </h4>
                                    <p className="text-xs text-gray-100 text-shadow-sm sm:text-sm md:text-lg">
                                        {song.artist}
                                    </p>
                                </div>
                                {isHostAndPro && index !== 0 && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            playQueuedSongNext({
                                                roomId,
                                                songId: song._id,
                                            })
                                        }}
                                    >
                                        <ListStartIcon />
                                    </Button>
                                )}
                                {isHostAndPro && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            deleteSong({
                                                roomId,
                                                songId: song._id,
                                            })
                                        }}
                                    >
                                        <Trash2Icon />
                                    </Button>
                                )}
                            </div>
                        </li>
                    ))
                ) : (
                    <p className="text-center">No songs in queue. Add some!</p>
                )}
            </ul>
            {hiddenSongs > 0 && (
                <p className="mt-4 text-center text-sm text-gray-100">
                    +{hiddenSongs} more {hiddenSongs === 1 ? "song" : "songs"}
                </p>
            )}
        </ScrollArea>
    )
}
