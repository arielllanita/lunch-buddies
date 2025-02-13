import { createId } from "@paralleldrive/cuid2";
import fs from "node:fs/promises";
import path from "path";

const UPLOAD_PATH = path.join(process.cwd(), "public", "dish-images");

export async function dishImageUpload(img: File) {
  const isUploadPathExist = await isPathExist(UPLOAD_PATH);

  if (!isUploadPathExist) {
    await fs.mkdir(UPLOAD_PATH, { recursive: true });
  }

  const fileType = img.type.split("/")[1];
  let documentHash = createId();
  let filePath = `${UPLOAD_PATH}/${documentHash}.${fileType}`;
  let fileExists = true;

  // Keep generating new hash until we find one that doesn't exist
  while (fileExists) {
    fileExists = await isPathExist(filePath);
    if (fileExists) {
      documentHash = createId();
      filePath = `${UPLOAD_PATH}/${documentHash}.${fileType}`;
    }
  }

  const data = await img.arrayBuffer();
  await fs.appendFile(filePath, Buffer.from(data));

  return `/dish-images/${documentHash}.${fileType}`;
}

export async function dishImageUpdate(oldImgPath: string, newImgFile: File) {
  await dishImageRemove(oldImgPath);
  const imgUrl = await dishImageUpload(newImgFile);
  return imgUrl;
}

export async function dishImageRemove(imgPath: string) {
  const img = path.join(process.cwd(), "public", imgPath);
  const isImgExist = await isPathExist(img);

  if (isImgExist) {
    await fs.unlink(img);
  }
}

export async function dishImageGet(imgPath: string) {
  const imgAbsolutePath = path.join(UPLOAD_PATH, imgPath);

  const isImgExist = await isPathExist(imgAbsolutePath);
  if (!isImgExist) return;

  const imageFile = await fs.readFile(imgAbsolutePath);
  return imageFile;
}

async function isPathExist(pathStr: string) {
  try {
    await fs.access(pathStr, fs.constants.F_OK);
    return true;
  } catch (error) {
    return false;
  }
}
