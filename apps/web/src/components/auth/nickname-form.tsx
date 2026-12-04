"use client"

import { useAuthedMutation } from "@/lib/auth"
import { api } from "@songup/backend/convex/_generated/api"
import { Input } from "@songup/ui/components/input"
import { SubmitButton } from "@songup/ui/components/submit-button"
import posthog from "posthog-js"
import { toast } from "sonner"

export function NicknameForm() {
    const setNickname = useAuthedMutation(api.nicknames.setNickname)

    return (
        <form
            action={async (formData) => {
                try {
                    await setNickname({
                        nickname: formData.get("nickname") as string,
                    })
                } catch (error) {
                    toast.error(
                        "Could not set your nickname. Please try again.",
                    )
                    posthog.captureException(error)
                }
            }}
        >
            <div className="flex flex-col gap-2">
                <Input
                    type="text"
                    name="nickname"
                    minLength={3}
                    maxLength={16}
                    required
                    placeholder="Enter nickname..."
                    className="bg-background text-foreground"
                />
                <SubmitButton>Set nickname</SubmitButton>
            </div>
        </form>
    )
}
