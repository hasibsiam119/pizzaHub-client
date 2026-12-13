"use client"

import { useRef, useState, type ChangeEvent } from "react"
import Image from "next/image"
import { ImagePlus, Loader2, Mail, UserRound } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

type ProfileUser = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: string
  businessName?: string | null
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default function ProfileSettingsPage() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-[#e8452c]" />
        Loading your profile...
      </div>
    )
  }

  if (!session?.user) return null

  return <ProfileForm key={session.user.id} user={session.user as ProfileUser} />
}

function ProfileForm({ user }: { user: ProfileUser }) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(user.name)
  const [businessName, setBusinessName] = useState(user.businessName ?? "")
  const [imageUrl, setImageUrl] = useState(user.image ?? "")
  const [previewUrl, setPreviewUrl] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const role = user.role || "customer"
  const displayImage = previewUrl || imageUrl

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image.")
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be 5 MB or smaller.")
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)

    const localPreview = URL.createObjectURL(file)
    setPreviewUrl(localPreview)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fetch("/auth/upload-image", {
        method: "POST",
        body: formData,
      })
      const data = await response.json()

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Image upload failed.")
      }

      setImageUrl(data.url)
      toast.success("Profile photo uploaded.")
    } catch (error) {
      setPreviewUrl("")
      URL.revokeObjectURL(localPreview)
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      )
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = () => {
    if (isUploading) return

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl("")
    setImageUrl("")
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving || isUploading) return

    if (!name.trim()) {
      toast.error("Please enter your name.")
      return
    }

    setIsSaving(true)

    try {
      // A variable lets Better Auth receive the custom "businessName" field
      // without duplicating its types on the client.
      const payload = {
        name: name.trim(),
        image: imageUrl || null,
        ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
      }

      const { error } = await authClient.updateUser(payload)

      if (error) {
        toast.error(error.message || "Could not update your profile.")
        return
      }

      setPreviewUrl("")
      toast.success("Profile updated.")
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Update the name, photo and restaurant details shown across PizzaHub. Your
        email, role and plan are managed by the platform and cannot be changed
        here.
      </p>

      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center">
            <Avatar size="lg" className="size-20">
              {displayImage ? (
                <AvatarImage src={displayImage} alt={name} />
              ) : null}
              <AvatarFallback>{getInitials(name)}</AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold">{user.name}</h2>
                <Badge
                  variant="outline"
                  className="bg-[#e8452c]/10 text-[#e8452c] capitalize dark:bg-[#e8452c]/15 dark:text-orange-400"
                >
                  {role}
                </Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Mail className="size-4 shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
            </div>
          </div>

          <form className="mt-6 grid gap-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="profile-name">Name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={isSaving}
                  className="h-10"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  value={user.email}
                  readOnly
                  disabled
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed.
                </p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="profile-role">Role</Label>
                <Input
                  id="profile-role"
                  value={role}
                  readOnly
                  disabled
                  className="h-10 capitalize"
                />
                <p className="text-xs text-muted-foreground">
                  Your role is read-only.
                </p>
              </div>
            </div>

            {role === "vendor" && (
              <div className="grid gap-2">
                <Label htmlFor="profile-business-name">Restaurant name</Label>
                <Input
                  id="profile-business-name"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="e.g. Slice & Co. Pizzeria"
                  disabled={isSaving}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Shown to customers on your menu items and order details.
                </p>
              </div>
            )}

            <div className="grid gap-2">
              <Label>Profile photo</Label>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                  {displayImage ? (
                    <Image
                      src={displayImage}
                      alt="Profile preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <UserRound className="size-7" />
                    </div>
                  )}
                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                      <Loader2 className="size-4 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_IMAGE_TYPES.join(",")}
                    onChange={handleImageChange}
                    disabled={isUploading || isSaving}
                    className="sr-only"
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploading || isSaving}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="size-4" />
                      {displayImage ? "Change photo" : "Upload photo"}
                    </Button>

                    {displayImage && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isUploading || isSaving}
                        onClick={removeImage}
                      >
                        Remove
                      </Button>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground">
                    JPG, PNG or WebP. Maximum 5 MB.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your new name and photo will appear across PizzaHub after
                saving.
              </p>
              <Button
                type="submit"
                disabled={isSaving || isUploading}
                className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : isUploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Uploading image…
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
