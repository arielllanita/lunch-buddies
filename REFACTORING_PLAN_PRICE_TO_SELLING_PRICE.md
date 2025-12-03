# Refactoring Plan: `price` → `sellingPrice`

## Context

The Prisma schema has been updated to rename the `price` field to `sellingPrice` (mapped to the existing `price` column in MongoDB). This improves code clarity by distinguishing between `sellingPrice` and `actualCost`, which is critical for profit calculations.

**Schema Change Already Made:**

```prisma
model Dish {
  // Before: price Float
  // After:
  sellingPrice Float    @map("price")  // Maps to existing "price" column in DB
  actualCost   Float    @default(0.0)
}
```

## Step 1: Regenerate Prisma Client ✅

**Command:**

```bash
npx prisma generate
```

**Why:** This updates the TypeScript types. After this, TypeScript will show errors everywhere `price` is still referenced, making it impossible to miss any occurrences.

---

## Step 2: Backend Actions (2 files)

### File: `actions/dish.actions.ts`

**Lines to change:**

- **Line 36:** `const price = Number(formData.get("price"));`
  - Change to: `const sellingPrice = Number(formData.get("price"));`
- **Line 45:** `data: { ...(imgUrl ? { imgUrl } : {}), name, type, supplierId, tags, price, actualCost },`
  - Change to: `data: { ...(imgUrl ? { imgUrl } : {}), name, type, supplierId, tags, sellingPrice, actualCost },`
- **Line 63:** `const price = Number(formData.get("price"));`
  - Change to: `const sellingPrice = Number(formData.get("price"));`
- **Line 68:** `data: { name, price, tags, type, supplierId, imgUrl, actualCost },`
  - Change to: `data: { name, sellingPrice, tags, type, supplierId, imgUrl, actualCost },`

**Summary:** 4 occurrences in this file.

---

### File: `actions/services/order.ts`

**Lines to change:**

- **Line 77:** `price: true,`
  - Change to: `sellingPrice: true,`
- **Line 106:** `const dishPrice = menu.price;`
  - Change to: `const dishPrice = menu.sellingPrice;`

**Summary:** 2 occurrences in this file.

---

## Step 3: Frontend - Form Schema (1 file)

### File: `app/(admin)/admin/add-dish/_utils/formSchema.ts`

**Note:** The form field name stays as `price` (it's just a form field name), but add a comment for clarity.

**Optional enhancement at line 7:**

```typescript
// This form field "price" represents the selling price, not cost
price: z.preprocess(
```

**Summary:** No code changes required, but adding a comment is helpful.

---

## Step 4: Frontend - Components (5 files)

### File: `app/(homepage)/homepage/_context/homepage.reducer.ts`

**Line 97:**

```typescript
// Before:
const discount = isFreeMainDishApplicable || isFreeSideDishApplicable ? curr.dish.price : 0;

// After:
const discount = isFreeMainDishApplicable || isFreeSideDishApplicable ? curr.dish.sellingPrice : 0;
```

**Summary:** 1 occurrence.

---

### File: `app/(homepage)/homepage/_components/dish_container.tsx`

**Line 107:**

```typescript
// Before:
{
  priceFormat(dish.price);
}

// After:
{
  priceFormat(dish.sellingPrice);
}
```

**Line 201:**

```typescript
// Before:
const discount = isFreeMainDishApplicable || isFreeSideDishApplicable ? menu.dish.price : 0;

// After:
const discount = isFreeMainDishApplicable || isFreeSideDishApplicable ? menu.dish.sellingPrice : 0;
```

**Line 267:**

```typescript
// Before:
{
  priceFormat(menu.dish.price);
}

// After:
{
  priceFormat(menu.dish.sellingPrice);
}
```

**Summary:** 3 occurrences in this file.

---

### File: `app/(homepage)/_components/user_cart.tsx`

**Line 54:**

```typescript
// Before:
const totalCost = sumBy(state.cart, (o) => o.dish.price * o.orderQuantity);

// After:
const totalCost = sumBy(state.cart, (o) => o.dish.sellingPrice * o.orderQuantity);
```

**Line 144:**

```typescript
// Before:
<TableCell>{priceFormat(menu.dish.price)}</TableCell>

// After:
<TableCell>{priceFormat(menu.dish.sellingPrice)}</TableCell>
```

**Line 148:**

```typescript
// Before:
menu.discount === menu.dish.price && "text-primary font-bold",

// After:
menu.discount === menu.dish.sellingPrice && "text-primary font-bold",
```

**Line 152:**

```typescript
// Before:
{
  menu.discount === menu.dish.price && "(Free)";
}

// After:
{
  menu.discount === menu.dish.sellingPrice && "(Free)";
}
```

**Summary:** 4 occurrences in this file.

---

### File: `app/(admin)/admin/add-dish/_components/dish_list.tsx`

**Line 95-97:**

```typescript
// Before:
{
  accessorKey: "price",
  header: "Selling Price",
  cell: ({ row }) => priceFormat(row.original.price),
},

// After:
{
  accessorKey: "sellingPrice",
  header: "Selling Price",
  cell: ({ row }) => priceFormat(row.original.sellingPrice),
},
```

**Line 165:**

```typescript
// Before:
price: dish.price,

// After:
sellingPrice: dish.sellingPrice,
```

**Line 178:**

```typescript
// Before (in form submission):
formData.append("price", `${values.price}`);

// After - NO CHANGE (this is the form field name, not the database field)
formData.append("price", `${values.price}`);
```

**Note:** The FormData still uses "price" as the key because that's what the backend expects from `formData.get("price")`. The form schema field name remains `price`.

**Line 272-277 (Edit Dialog):**

```typescript
// Before:
<FormField
  control={form.control}
  name="price"
  render={({ field }) => (
    <FormItem className="flex-1">
      <FormLabel>Price</FormLabel>

// After:
<FormField
  control={form.control}
  name="price"
  render={({ field }) => (
    <FormItem className="flex-1">
      <FormLabel>Selling Price</FormLabel>
```

**Summary:** 2 code changes + 1 label improvement.

---

### File: `app/(admin)/admin/add-dish/_components/add_dish.tsx`

**Line 48:**

```typescript
// Before:
price: 1,

// After - NO CHANGE (this is the form field default value)
price: 1,
```

**Line 78:**

```typescript
// Before:
formData.append("price", `${values.price}`);

// After - NO CHANGE (this is the form field name)
formData.append("price", `${values.price}`);
```

**Line 199 (Label):**

```typescript
// Before:
<FormLabel>Selling Price</FormLabel>

// After - NO CHANGE (already says "Selling Price")
<FormLabel>Selling Price</FormLabel>
```

**Summary:** No changes needed - form field names stay the same.

---

## Step 5: Database Seed File (1 file)

### File: `prisma/seed.ts`

**Line 354:**

```typescript
// Before:
const dishPrice = dish.price;

// After:
const dishPrice = dish.sellingPrice;
```

**Line 381:**

```typescript
// Before:
const dishPrice = dish.price;

// After:
const dishPrice = dish.sellingPrice;
```

**Summary:** 2 occurrences in this file.

---

## Step 6: Verification & Testing

### 6.1 Check TypeScript Compilation

```bash
npm run build
# or
npx tsc --noEmit
```

**Expected:** No TypeScript errors related to `price` on Dish model.

---

### 6.2 Check for Any Missed References

```bash
# Search for .price access on dish objects
npx grep -r "\.price\b" --include="*.ts" --include="*.tsx" app/ actions/
```

**Expected:** Should only find references to:

- Form field names (e.g., `values.price`)
- FormData keys (e.g., `formData.get("price")`)
- Other models that still use `price` (if any)

**Should NOT find:** `dish.price`, `menu.dish.price`, `row.original.price` (for Dish)

---

### 6.3 Test the Application

**Critical Flows to Test:**

1. **Admin - Add Dish**
   - Navigate to `/admin/add-dish`
   - Create a new dish with selling price and actual cost
   - Verify it saves correctly

2. **Admin - Edit Dish**
   - Edit an existing dish
   - Verify selling price displays correctly
   - Update and save changes

3. **Admin - View Dish List**
   - Check that the "Selling Price" column displays correct values
   - Sort by selling price to verify data integrity

4. **User - View Menu**
   - Navigate to homepage
   - Verify dish prices display correctly

5. **User - Add to Cart**
   - Add dishes to cart
   - Verify prices calculate correctly
   - Check discount calculations (for free first orders)

6. **User - Submit Order**
   - Submit an order
   - Verify the order stores correct selling price and actual cost

7. **Admin - View Orders/Reports**
   - Check that orders show correct pricing
   - Verify profit calculations (sellingPrice - actualCost)

---

## Step 7: Database Verification

**Important:** No database migration is needed! The `@map("price")` directive means:

- Code uses: `sellingPrice`
- Database column stays: `price`

**Verify this with Prisma Studio:**

```bash
npx prisma studio
```

Check that the `Dish` collection still has a `price` field in MongoDB.

---

## Files Summary

**Total files to modify:** 6 files + 1 seed file

| File                                                     | Changes       | Priority |
| -------------------------------------------------------- | ------------- | -------- |
| `actions/dish.actions.ts`                                | 4 occurrences | High     |
| `actions/services/order.ts`                              | 2 occurrences | High     |
| `app/(homepage)/homepage/_context/homepage.reducer.ts`   | 1 occurrence  | High     |
| `app/(homepage)/homepage/_components/dish_container.tsx` | 3 occurrences | High     |
| `app/(homepage)/_components/user_cart.tsx`               | 4 occurrences | High     |
| `app/(admin)/admin/add-dish/_components/dish_list.tsx`   | 2 occurrences | Medium   |
| `prisma/seed.ts`                                         | 2 occurrences | Low      |

**Form files (no code changes needed):**

- `app/(admin)/admin/add-dish/_components/add_dish.tsx` - Already correct
- `app/(admin)/admin/add-dish/_utils/formSchema.ts` - Already correct

---

## Rollback Plan (If Needed)

If something goes wrong:

1. **Revert schema change:**

```prisma
# In prisma/schema.prisma, change back to:
price        Float    // Remove @map annotation
actualCost   Float    @default(0.0)
```

2. **Regenerate Prisma Client:**

```bash
npx prisma generate
```

3. **Revert all code changes** (use git)

```bash
git checkout -- actions/ app/
```

---

## Expected Outcome

After completing this refactoring:

✅ Code is self-documenting (`sellingPrice` vs `actualCost`)  
✅ No database migration needed (using `@map`)  
✅ TypeScript catches any future mistakes  
✅ Profit calculations are crystal clear  
✅ Future developers won't confuse price types

---

## Notes

- **Form field names** stay as `price` - only the Prisma model field changes
- **Database column** stays as `price` - using `@map("price")`
- **No data migration needed** - this is purely a code-level change
- **TypeScript is your friend** - after `prisma generate`, it will show you every place that needs updating

---

## Quick Reference: Search & Replace Pattern

**NOT RECOMMENDED to do blind search/replace**, but for reference:

```
Search:  dish\.price
Replace: dish.sellingPrice

Search:  original\.price
Replace: original.sellingPrice

Search:  menu\.price
Replace: menu.sellingPrice
```

**⚠️ Warning:** Only use these patterns on Dish-related code. Don't blindly replace everywhere as other models might legitimately use `price`.

---

_Generated: 2025-12-03_  
_Schema Version: Prisma 6 with MongoDB_  
_Field Change: `Dish.price` → `Dish.sellingPrice` (mapped to `price` in DB)_
