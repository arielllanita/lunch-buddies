# Refactoring Checklist: price → sellingPrice

Use this checklist to track your progress. Check off each item as you complete it.

## Pre-Flight

- [ ] Read the full `REFACTORING_PLAN_PRICE_TO_SELLING_PRICE.md`
- [ ] Ensure you're on a feature branch (not main/develop)
- [ ] Commit any pending changes

## Step 1: Prisma

- [ ] Run `npx prisma generate`
- [ ] Verify TypeScript shows errors for `price` references

## Step 2: Backend (2 files)

- [ ] `actions/dish.actions.ts` - 4 changes
  - [ ] Line 36: `price` → `sellingPrice` (variable)
  - [ ] Line 45: `price` → `sellingPrice` (in data object)
  - [ ] Line 63: `price` → `sellingPrice` (variable)
  - [ ] Line 68: `price` → `sellingPrice` (in data object)
- [ ] `actions/services/order.ts` - 2 changes
  - [ ] Line 77: `price: true` → `sellingPrice: true`
  - [ ] Line 106: `menu.price` → `menu.sellingPrice`

## Step 3: Frontend Components (4 files)

- [ ] `app/(homepage)/homepage/_context/homepage.reducer.ts` - 1 change
  - [ ] Line 97: `curr.dish.price` → `curr.dish.sellingPrice`

- [ ] `app/(homepage)/homepage/_components/dish_container.tsx` - 3 changes
  - [ ] Line 107: `dish.price` → `dish.sellingPrice`
  - [ ] Line 201: `menu.dish.price` → `menu.dish.sellingPrice`
  - [ ] Line 267: `menu.dish.price` → `menu.dish.sellingPrice`

- [ ] `app/(homepage)/_components/user_cart.tsx` - 4 changes
  - [ ] Line 54: `o.dish.price` → `o.dish.sellingPrice`
  - [ ] Line 144: `menu.dish.price` → `menu.dish.sellingPrice`
  - [ ] Line 148: `menu.dish.price` → `menu.dish.sellingPrice`
  - [ ] Line 152: `menu.dish.price` → `menu.dish.sellingPrice`

- [ ] `app/(admin)/admin/add-dish/_components/dish_list.tsx` - 3 changes
  - [ ] Line 95: `accessorKey: "price"` → `accessorKey: "sellingPrice"`
  - [ ] Line 97: `row.original.price` → `row.original.sellingPrice`
  - [ ] Line 165: `price: dish.price` → `sellingPrice: dish.sellingPrice`
  - [ ] Line 275: Label says "Selling Price" (verify/update if needed)

## Step 4: Seed File (Optional)

- [ ] `prisma/seed.ts` - 2 changes
  - [ ] Line 354: `dish.price` → `dish.sellingPrice`
  - [ ] Line 381: `dish.price` → `dish.sellingPrice`

## Step 5: Verification

- [ ] Run TypeScript check: `npx tsc --noEmit`
- [ ] No TypeScript errors
- [ ] Search for remaining `.price` on Dish: `npx grep -r "\.price\b" app/ actions/`
- [ ] Only form field references remain

## Step 6: Build & Run

- [ ] Run `npm run build` (or `npm run dev`)
- [ ] No build errors
- [ ] Application starts successfully

## Step 7: Manual Testing

- [ ] **Admin: Add Dish**
  - [ ] Form displays correctly
  - [ ] Can create new dish with selling price
  - [ ] Data saves correctly

- [ ] **Admin: Edit Dish**
  - [ ] Edit form shows selling price correctly
  - [ ] Can update selling price
  - [ ] Changes save correctly

- [ ] **Admin: Dish List**
  - [ ] "Selling Price" column displays
  - [ ] Values are correct
  - [ ] Sorting works

- [ ] **User: Homepage**
  - [ ] Dishes display with correct prices
  - [ ] No console errors

- [ ] **User: Add to Cart**
  - [ ] Prices display correctly in cart
  - [ ] Discount calculations work (if applicable)
  - [ ] Total calculations correct

- [ ] **User: Submit Order**
  - [ ] Order submits successfully
  - [ ] Prices stored correctly in database

- [ ] **Admin: View Orders**
  - [ ] Orders show correct selling price
  - [ ] Actual cost displays correctly
  - [ ] Profit calculation works (if you have this feature)

## Step 8: Database Check

- [ ] Run `npx prisma studio`
- [ ] Verify Dish collection still has `price` field in MongoDB
- [ ] Verify new records save to `price` field correctly

## Step 9: Final Checks

- [ ] Check linter: `npm run lint`
- [ ] No linting errors related to changes
- [ ] All tests pass (if you have tests): `npm test`

## Step 10: Clean Up

- [ ] Remove old comments referencing "price ambiguity"
- [ ] Update any documentation (if needed)
- [ ] Review git diff one more time

## Step 11: Commit

- [ ] Stage changes: `git add -A`
- [ ] Commit with clear message:

  ```
  git commit -m "refactor: rename Dish.price to sellingPrice for clarity

  - Maps to existing 'price' column in DB using @map
  - Improves code clarity by distinguishing from actualCost
  - No database migration required
  - Updated all references across frontend and backend"
  ```

## Rollback (If Needed)

- [ ] Revert schema in `prisma/schema.prisma`
- [ ] Run `npx prisma generate`
- [ ] Run `git checkout -- .` or restore from stash

---

**Total Changes:** ~18 occurrences across 7 files  
**Estimated Time:** 15-30 minutes  
**Risk Level:** Low (no DB changes, TypeScript catches errors)

---

## Quick Stats

- Backend files: 2
- Frontend files: 4
- Seed file: 1
- Total LOC changed: ~18 lines
- Breaking changes: None (DB stays same)
