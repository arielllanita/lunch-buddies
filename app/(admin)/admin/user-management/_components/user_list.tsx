"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePaginator } from "@/hooks/use-paginator";
import { User } from "@prisma/client";
import { debounce } from "lodash";
import { Save, Search, SquarePen, Trash, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { capitalCase } from "change-case";
import ClientPagination from "@/components/client_pagination";
import { removeUser } from "@/actions/user.action";
import { PasswordInput } from "@/components/input_password";

export default function UserList({ users }: { users: User[] }) {
  const itemsPerPage = 10;
  const paginator = usePaginator(users, itemsPerPage);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Users List</h1>

          <div className="relative w-[300px]">
            <div className="flex justify-center items-center w-10 h-full absolute left-0 top-0">
              <Search className="h-4 w-4 text-primary" />
            </div>

            <Input
              type="search"
              placeholder="Search"
              className="pl-10"
              onChange={debounce(function (e: ChangeEvent<HTMLInputElement>) {
                const value = e.target.value.trim() || undefined;
                console.log("value", value);
              }, 1500)}
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>First Name</TableHead>
              <TableHead>Last Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>User Type</TableHead>
              <TableHead></TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginator.itemsOnPage.map((user) => (
              <Row key={user.id} user={user} />
            ))}
          </TableBody>
        </Table>

        <ClientPagination {...paginator} arrayLength={users.length} itemsPerPage={itemsPerPage} />
      </CardContent>
    </Card>
  );
}

function Row({ user }: { user: User }) {
  const [isEditMode, setIsEditMode] = useState(false);

  if (isEditMode) {
    return (
      <EditingRow user={user} cancelEditing={() => setIsEditMode(false)}  />
    );
  }

  return (
    <TableRow>
      <TableCell>{user.firstName}</TableCell>
      <TableCell>{user.lastName}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>{capitalCase(user.role)}</TableCell>
      <TableCell></TableCell>
      <TableCell>
        <div className="flex justify-end gap-3">
          <Button variant={"outline"} size={"icon"} onClick={() => setIsEditMode(true)}>
            <SquarePen />
          </Button>

          <DeleteBtn user={user} />
        </div>
      </TableCell>
    </TableRow>
  );
}

function EditingRow({ user, cancelEditing }: { user: User; cancelEditing: () => void }) {
  async function saveHandle() {}

  return (
    <TableRow>
      <TableCell>{user.firstName}</TableCell>
      <TableCell>{user.lastName}</TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>{capitalCase(user.role)}</TableCell>
      <TableCell>
        <PasswordInput />
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-3">
          <Button variant={"outline"} size={"icon"} onClick={saveHandle}>
            <Save />
          </Button>

          <Button variant={"outline"} size={"icon"} onClick={cancelEditing}>
            <X />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function DeleteBtn({ user }: { user: User }) {
  const router = useRouter();

  const removeHandler = async () => {
    await removeUser(user.id);

    toast.success(`${user.firstName} ${user.lastName} has been deleted`);
    router.refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"outline"} size={"icon"}>
          <Trash className="text-destructive" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            Are you sure want to delete {user.firstName} {user.lastName}?
          </DialogTitle>
          <DialogDescription>
            <span>
              All orders made by this user will be deleted immediately. You can&apos;t undo this
              action.
            </span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"ghost"}>Cancel</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={removeHandler}>
            Yes, Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
