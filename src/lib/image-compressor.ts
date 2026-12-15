/**
 * Comprime y redimensiona una imagen en el navegador del cliente usando Canvas
 * antes de enviarla al servidor, garantizando un peso ligero (< 500 KB habitualmente)
 * y una resolución óptima para web (máx. 1600px).
 */
export async function compressRecipeImage(
  file: File,
  options = { maxDimension: 1600, quality: 0.82 }
): Promise<File> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      const { maxDimension, quality } = options;

      // Escalar proporcionalmente solo si supera la dimensión máxima
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("No se pudo inicializar el contexto gráfico del navegador."));
        return;
      }

      // Dibujar con suavizado de alta calidad
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      // Exportar a WebP (con fallback automático a JPEG si el navegador no soporta WebP)
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Error al comprimir la imagen."));
            return;
          }

          const outputType = blob.type || "image/webp";
          const extension = outputType === "image/webp" ? "webp" : "jpg";
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          const compressedFile = new File([blob], `${baseName}.${extension}`, {
            type: outputType,
            lastModified: Date.now(),
          });

          resolve(compressedFile);
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No se pudo leer el archivo de imagen seleccionado."));
    };

    img.src = objectUrl;
  });
}