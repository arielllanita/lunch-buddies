import Image from "next/image";

export default function ClosedPantry() {
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center">
      <h3 className="text-3xl">Sorry...</h3>
      <h3 className="text-3xl">Pantry is already closed.</h3>
      <Image src={"/images/sad-face.png"} alt="Sad face" width={300} height={300} />
      <p className="text-muted-foreground">No more orders will be taken at this moment.</p>
    </div>
  );
}
