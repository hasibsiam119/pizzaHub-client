"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ImagePlus, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { getTokenFromClient } from "@/lib/getTokenFromClient"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const categories = ["Vegetarian", "Chicken", "Meat"]
const locations = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet"]

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

type FieldErrors = {
  name?: string
  category?: string
  description?: string
  price?: string
  location?: string
  image?: string
}

export default function AddMenuItemPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef("")

  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [location, setLocation] = useState("")

  const [imageUrl, setImageUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [planError, setPlanError] = useState("")

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const clearError = (field: keyof FieldErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const setPreview = (url: string) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = url
    setPreviewUrl(url)
  }

  const removeImage = () => {
    if (isUploading) return

    setPreview("")
    setImageUrl("")
    setUploadProgress(0)
    clearError("image")

    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const uploadImage = (file: File) => {
    setIsUploading(true)
    setUploadProgress(0)
    setImageUrl("")
    clearError("image")

    const formData = new FormData()
    formData.append("image", file)

    const request = new XMLHttpRequest()
    request.open("POST", "/auth/upload-image")

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    const handleFailure = (message: string) => {
      setPreview("")
      setUploadProgress(0)
      setIsUploading(false)
      toast.error(message)
    }

    request.onload = () => {
      try {
        const data = JSON.parse(request.responseText) as {
          url?: string
          error?: string
        }

        if (request.status < 200 || request.status >= 300 || !data.url) {
          throw new Error(data.error || "Image upload failed.")
        }

        setImageUrl(data.url)
        setUploadProgress(100)
        setIsUploading(false)
        toast.success("Image uploaded.")
      } catch (error) {
        handleFailure(
          error instanceof Error ? error.message : "Image upload failed."
        )
      }
    }

    request.onerror = () =>
      handleFailure(
        "Image upload failed. Please check your connection and try again."
      )

    request.send(formData)
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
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

    setPreview(URL.createObjectURL(file))
    uploadImage(file)
  }

  const validate = () => {
    const nextErrors: FieldErrors = {}
    const numericPrice = Number(price)

    if (!name.trim()) {
      nextErrors.name = "Please enter the item name."
    }

    if (!category) {
      nextErrors.category = "Please select a category."
    }

    if (!description.trim()) {
      nextErrors.description = "Please enter a description."
    }

    if (!price.trim()) {
      nextErrors.price = "Please enter a price."
    } else if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Price must be a positive number."
    }

    if (!location) {
      nextErrors.location = "Please select a location."
    }

    if (!imageUrl) {
      nextErrors.image = "Please upload an item image."
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const resetForm = () => {
    setName("")
    setCategory("")
    setDescription("")
    setPrice("")
    setLocation("")

    setImageUrl("")
    setUploadProgress(0)
    setPreview("")

    setErrors({})
    setPlanError("")

    if (fileInputRef.current) fileInputRef.current.value = ""
  }
  
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isUploading || isSubmitting) return

    if (!validate()) {
      toast.error("Please fix the highlighted fields before saving.")
      return
    }

    setIsSubmitting(true)
    setPlanError("")

    try {
      const token = await getTokenFromClient()

      if (!token) {
        toast.error("Your session has expired. Please sign in again.")
        return
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/menu`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          category,
          description: description.trim(),
          price: Number(price),
          location,
          image: imageUrl,
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        message?: string
      } | null
      const message = data?.message || "Something went wrong. Please try again."

      if (response.status === 403 && /free plan/i.test(message)) {
        setPlanError(message)
        toast.error("You have reached the Free plan limit.")
        router.push("/checkout")
        return
      }

      if (!response.ok) {
        throw new Error(message)
      }

      toast.success(message)
      resetForm()
      router.push("/dashboard/my-menu-items")
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add the menu item. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Create a new pizza listing for your storefront. Add clear details so
        customers know exactly what they are ordering.
      </p>

      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6 sm:p-8">
          {planError && (
            <div className="mb-5 flex flex-col gap-2 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
              <p>{planError}</p>
              <Link
                href="/dashboard/subscription"
                className="shrink-0 font-semibold underline underline-offset-4"
              >
                Upgrade to Premium
              </Link>
            </div>
          )}

          <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="item-name">
                  Item name
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="item-name"
                  name="name"
                  placeholder="e.g. Margherita Pizza"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    clearError("name")
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "item-name-error" : undefined}
                  disabled={isSubmitting}
                  className="h-10"
                />
                {errors.name && (
                  <p id="item-name-error" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-price">
                  Price (৳)
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="item-price"
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder="450"
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value)
                    clearError("price")
                  }}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={
                    errors.price ? "item-price-error" : undefined
                  }
                  disabled={isSubmitting}
                  className="h-10"
                />
                {errors.price && (
                  <p id="item-price-error" className="text-xs text-destructive">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-category">
                  Category
                  <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={category || null}
                  onValueChange={(value) => {
                    setCategory(value ?? "")
                    clearError("category")
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id="item-category"
                    className="h-10 w-full"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                      errors.category ? "item-category-error" : undefined
                    }
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p
                    id="item-category-error"
                    className="text-xs text-destructive"
                  >
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-location">
                  Location
                  <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={location || null}
                  onValueChange={(value) => {
                    setLocation(value ?? "")
                    clearError("location")
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id="item-location"
                    className="h-10 w-full"
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={
                      errors.location ? "item-location-error" : undefined
                    }
                  >
                    <SelectValue placeholder="Select a location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.location && (
                  <p
                    id="item-location-error"
                    className="text-xs text-destructive"
                  >
                    {errors.location}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="item-image">
                Item image
                <span className="text-destructive">*</span>
              </Label>
              <input
                ref={fileInputRef}
                id="item-image"
                name="image-file"
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={handleImageChange}
                disabled={isUploading || isSubmitting}
                aria-describedby={
                  errors.image ? "item-image-error" : "item-image-hint"
                }
                className="sr-only"
              />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="relative aspect-[4/3] w-full max-w-64 overflow-hidden rounded-xl border border-border bg-muted">
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt="Menu item preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
                      <ImagePlus className="size-7" />
                      <p className="text-xs">
                        Add a clear photo of your pizza.
                      </p>
                    </div>
                  )}

                  {isUploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 text-xs font-medium text-white">
                      <Loader2 className="size-5 animate-spin" />
                      <span>
                        {uploadProgress > 0
                          ? `${uploadProgress}%`
                          : "Uploading…"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploading || isSubmitting}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="size-4" />
                      {previewUrl ? "Change image" : "Choose image"}
                    </Button>

                    {previewUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isUploading || isSubmitting}
                        onClick={removeImage}
                      >
                        Remove
                      </Button>
                    )}
                  </div>

                  <p
                    id="item-image-hint"
                    className="text-xs text-muted-foreground"
                  >
                    JPG, PNG or WebP. Maximum 5 MB.
                  </p>

                  {isUploading && (
                    <div
                      className="h-1.5 w-44 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={uploadProgress}
                      aria-label="Image upload progress"
                    >
                      <div
                        className="h-full rounded-full bg-[#e8452c] transition-[width] duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  {imageUrl && !isUploading && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                      Image uploaded and ready to save.
                    </p>
                  )}

                  {errors.image && (
                    <p
                      id="item-image-error"
                      className="text-xs text-destructive"
                    >
                      {errors.image}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="item-description">
                Description
                <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="item-description"
                name="description"
                placeholder="Describe the toppings, crust and anything that makes this pizza special."
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  clearError("description")
                }}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "item-description-error" : undefined
                }
                disabled={isSubmitting}
                className="min-h-28"
              />
              {errors.description && (
                <p
                  id="item-description-error"
                  className="text-xs text-destructive"
                >
                  {errors.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your listing will be submitted for admin approval before it
                appears on the menu.
              </p>
              <Button
                type="submit"
                disabled={isUploading || isSubmitting}
                className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
              >
                {isSubmitting ? (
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
                  "Save Menu Item"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
