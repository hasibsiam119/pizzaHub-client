"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Store,
  UserRound,
  Utensils,
} from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getDashboardPath } from "@/lib/dashboard-path"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const accountTypes = [
  {
    value: "customer" as const,
    title: "Customer",
    subtitle: "Pizza Lover",
    description: "Discover delicious pizzas and enjoy your favorite meals.",
    icon: Utensils,
  },
  {
    value: "vendor" as const,
    title: "Vendor",
    subtitle: "Restaurant Owner",
    description:
      "Manage your restaurant, publish menu items and receive orders.",
    icon: Store,
  },
]

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

type FieldErrors = {
  name?: string
  email?: string
  password?: string
  role?: string
}

export default function SignUpPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<"customer" | "vendor">("customer")
  const [businessName, setBusinessName] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})

  const [imageUrl, setImageUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  // If the visitor already has a session (for example after returning from
  // Google OAuth), send them to the dashboard for their role.
  useEffect(() => {
    let isActive = true

    authClient.getSession().then(({ data }) => {
      if (!isActive || !data?.user) return

      const userRole = (data.user as { role?: string }).role
      if (userRole) router.replace(getDashboardPath())
    })

    return () => {
      isActive = false
    }
  }, [router])

  const clearError = (field: keyof FieldErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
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
    setImageUrl("")
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fetch("/auth/upload-image", {
        method: "POST",
        body: formData,
      })
      const data = await response.json()

      if (!response.ok) {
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

  const validate = () => {
    const nextErrors: FieldErrors = {}

    if (!name.trim()) {
      nextErrors.name = "Please enter your full name."
    }

    if (!email.trim()) {
      nextErrors.email = "Please enter your email address."
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address."
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters."
    } else if (!/[A-Z]/.test(password)) {
      nextErrors.password = "Password must include an uppercase letter."
    } else if (!/[a-z]/.test(password)) {
      nextErrors.password = "Password must include a lowercase letter."
    }

    if (!role) {
      nextErrors.role = "Please choose an account type."
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validate()) return

    if (isUploading) {
      toast.info("Please wait for your photo to finish uploading.")
      return
    }

    setIsSubmitting(true)

    try {
      // A variable (instead of an inline object) lets Better Auth receive the
      // custom "role" field without duplicating its types on the client.
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === "vendor" && businessName.trim()
          ? { businessName: businessName.trim() }
          : {}),
        ...(imageUrl ? { image: imageUrl } : {}),
      }

      const { error } = await authClient.signUp.email(payload)

      if (error) {
        toast.error(error.message || "We could not create your account.")
        return
      }

      toast.success("Welcome to PizzaHub! Your account is ready.")
      router.push(getDashboardPath())
      router.refresh()
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/sign-up",
      })

      if (error) {
        toast.error(
          error.message || "Google sign-up is not available right now."
        )
      }
    } catch {
      toast.error("Google sign-up is not available right now.")
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <>
      <title>Create your account | PizzaHub</title>
      <Card className="rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Create your account
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Join PizzaHub as a pizza lover or a restaurant partner.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  clearError("name")
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className="h-11"
              />
              {errors.name && (
                <p id="name-error" className="text-xs text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearError("email")
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="h-11"
              />
              {errors.email && (
                <p id="email-error" className="text-xs text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearError("password")
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "password-error" : "password-hint"
                  }
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  aria-controls="password"
                  className="absolute top-1/2 right-1 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p id="password-error" className="text-xs text-destructive">
                  {errors.password}
                </p>
              ) : (
                <p id="password-hint" className="text-xs text-muted-foreground">
                  At least 6 characters with uppercase and lowercase letters.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">
                Profile photo{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </p>

              <div className="flex items-center gap-4">
                <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt="Profile photo preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <UserRound className="size-8 text-muted-foreground" />
                  )}

                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                      <Loader2 className="size-5 animate-spin text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="size-4" />
                      {previewUrl ? "Change photo" : "Upload photo"}
                    </Button>

                    {previewUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isUploading}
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

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            </div>

            <fieldset className="min-w-0 space-y-2">
              <legend className="text-sm font-medium">
                Choose your account type
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                {accountTypes.map((type) => {
                  const Icon = type.icon
                  const isSelected = role === type.value

                  return (
                    <label
                      key={type.value}
                      className={cn(
                        "relative cursor-pointer rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#e8452c] has-[:focus-visible]:ring-offset-2",
                        isSelected
                          ? "border-[#e8452c] bg-[#e8452c]/5"
                          : "border-border bg-white hover:border-[#e8452c]/50 hover:bg-[#fff8f0] dark:bg-transparent dark:hover:bg-[#e8452c]/5"
                      )}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={type.value}
                        checked={isSelected}
                        onChange={() => {
                          setRole(type.value)
                          clearError("role")
                        }}
                        className="sr-only"
                      />

                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-9 items-center justify-center rounded-lg",
                            isSelected
                              ? "bg-[#e8452c] text-white"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span>
                          <span className="block text-sm leading-tight font-semibold">
                            {type.title}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {type.subtitle}
                          </span>
                        </span>
                      </span>

                      <span className="mt-3 block text-xs leading-relaxed text-muted-foreground">
                        {type.description}
                      </span>

                      {isSelected && (
                        <Check className="absolute top-3 right-3 size-4 text-[#e8452c]" />
                      )}
                    </label>
                  )
                })}
              </div>

              {errors.role && (
                <p className="text-xs text-destructive">{errors.role}</p>
              )}
            </fieldset>

            {role === "vendor" && (
              <div className="space-y-2">
                <Label htmlFor="businessName">
                  Restaurant name{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="e.g. Slice & Co. Pizzeria"
                  disabled={isSubmitting}
                  className="h-11"
                />
                <p className="text-xs text-muted-foreground">
                  Shown to customers on your menu items. You can change it later
                  in Profile Settings.
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || isUploading || isGoogleLoading}
              className="h-11 w-full rounded-lg bg-[#e8452c] font-semibold text-white shadow-sm shadow-orange-900/20 hover:bg-[#d13a23]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              or continue with
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignUp}
            disabled={isSubmitting || isUploading || isGoogleLoading}
            className="h-11 w-full rounded-lg bg-white font-medium dark:bg-transparent"
          >
            {isGoogleLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
                <path
                  fill="#4285F4"
                  d="M21.6 12.23c0-.68-.06-1.34-.18-1.97H12v3.73h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.28Z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.7 0 4.96-.9 6.61-2.43l-3.23-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A10 10 0 0 0 12 22Z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.41 13.9a6 6 0 0 1 0-3.8V7.52H3.07a10 10 0 0 0 0 8.96l3.34-2.58Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.52l3.34 2.58C7.2 7.72 9.4 5.96 12 5.96Z"
                />
              </svg>
            )}
            Continue with Google
          </Button>

          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
            Signing up with Google creates a <strong>Customer</strong> account.
            To sell on PizzaHub, use the email form above and choose Vendor.
          </p>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-medium text-[#e8452c] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </>
  )
}
