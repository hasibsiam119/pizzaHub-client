"use client"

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

export default function AddMenuItemPage() {
  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Create a new pizza listing for your storefront. Add clear details so
        customers know exactly what they are ordering.
      </p>

      <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
        <CardContent className="p-6 sm:p-8">
          <form
            className="grid gap-5"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="item-name">Item name</Label>
                <Input
                  id="item-name"
                  name="name"
                  placeholder="e.g. Margherita Pizza"
                  className="h-10"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-price">Price (৳)</Label>
                <Input
                  id="item-price"
                  name="price"
                  type="number"
                  min="0"
                  placeholder="450"
                  className="h-10"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-category">Category</Label>
                <Select name="category">
                  <SelectTrigger id="item-category" className="h-10 w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="item-location">Location</Label>
                <Select name="location">
                  <SelectTrigger id="item-location" className="h-10 w-full">
                    <SelectValue placeholder="Select a location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="item-image">Image URL</Label>
              <Input
                id="item-image"
                name="image"
                type="url"
                placeholder="https://example.com/pizza.jpg"
                className="h-10"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="item-description">Description</Label>
              <Textarea
                id="item-description"
                name="description"
                placeholder="Describe the toppings, crust and anything that makes this pizza special."
                className="min-h-28"
              />
            </div>

            <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your listing will be saved to your vendor menu.
              </p>
              <Button
                type="submit"
                className="rounded-full bg-[#e8452c] px-6 font-semibold text-white hover:bg-[#d13a23]"
              >
                Save Menu Item
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
