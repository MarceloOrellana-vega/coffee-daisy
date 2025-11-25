import { xanoRequest, XANO_API_BASE } from './xanoClient';

const UPLOAD_PATH = import.meta?.env?.VITE_XANO_UPLOAD_PATH || '/upload/image';
const UPLOAD_FIELD = import.meta?.env?.VITE_XANO_UPLOAD_FIELD || 'content';
// Si existe una ruta para relacionar imágenes adicionales al producto, opcionalmente úsala.
const PRODUCT_IMAGES_REL_PATH = import.meta?.env?.VITE_XANO_PRODUCT_IMAGES_REL_PATH || '';

export async function listProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  const path = `/product${query ? `?${query}` : ''}`;
  const data = await xanoRequest(path, { kind: 'api' });
  const list = Array.isArray(data) ? data : (data?.items || []);

  // Helper para arreglar URLs relativas
  const fixUrl = (url) => {
    if (typeof url === 'string' && url.startsWith('/')) {
      try {
        const origin = new URL(XANO_API_BASE).origin;
        return `${origin}${url}`;
      } catch (e) { return url; }
    }
    return url;
  };

  const fixedList = list.map(p => {
    const newItem = { ...p };
    if (newItem.image_url) newItem.image_url = fixUrl(newItem.image_url);
    if (newItem.image) newItem.image = fixUrl(newItem.image);
    if (newItem.images && Array.isArray(newItem.images)) {
      newItem.images = newItem.images.map(img => {
        if (typeof img === 'string') return fixUrl(img);
        if (img?.url) return { ...img, url: fixUrl(img.url) };
        if (img?.path) return { ...img, path: fixUrl(img.path) };
        return img;
      });
    }
    return newItem;
  });
  return fixedList;
}

export async function getProduct(id) {
  return xanoRequest(`/product/${id}`, { kind: 'api' });
}

export async function createProduct(payload) {
  // payload puede incluir: { name, description, price, stock, owner, imageFile?: File, images?: File[] }
  const { imageFile = null, images = [], image_url, ...fields } = payload;

  // Subir archivos si vienen; Xano espera el campo con nombre UPLOAD_FIELD y puede ser array
  let uploadedUrls = [];
  let rawList = [];
  const files = [...images];
  if (imageFile) files.push(imageFile);
  if (files.length) {
    // Subimos archivos en paralelo para asegurar que Xano procese todos
    const uploadPromises = files.map(async (f) => {
      const fd = new FormData();
      fd.append(UPLOAD_FIELD, f);
      try {
        const res = await xanoRequest(UPLOAD_PATH, { method: 'POST', body: fd, kind: 'api' });
        return res;
      } catch (e) {
        console.error('Error uploading file:', e);
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    
    // Filtramos nulos y aplanamos
    results.forEach(res => {
      if (!res) return;
      if (Array.isArray(res)) {
        rawList.push(...res);
      } else if (res?.images && Array.isArray(res.images)) {
        rawList.push(...res.images);
      } else if (res?.content && Array.isArray(res.content)) {
        rawList.push(...res.content);
      } else {
        rawList.push(res);
      }
    });




    uploadedUrls = rawList.map((item) => {
      let url = item?.url || item?.path || item?.file?.path || item;
      if (typeof url === 'string' && url.startsWith('/')) {
        const origin = new URL(import.meta.env.VITE_XANO_API_BASE).origin;
        url = `${origin}${url}`;
      }
      return url;
    });
  }

  // Usamos 'images' porque es lo que tiene la BD. Enviamos rawList (objetos) o uploadedUrls (strings).
  // Xano suele preferir el objeto completo para columnas de tipo Image, o la URL absoluta.
  // Probaremos enviando rawList si existe, o uploadedUrls.
  const finalImages = rawList.length > 0 ? rawList : uploadedUrls;
  
  // Eliminamos image_url del body porque no existe en la BD
  const body = { ...fields, images: finalImages };
  
  const created = await xanoRequest('/product', { method: 'POST', body, kind: 'api' });

  // Si hay una ruta de relación configurada (legacy), agrega el resto de imágenes
  if (PRODUCT_IMAGES_REL_PATH && uploadedUrls.length > 1) {
    const relPath = PRODUCT_IMAGES_REL_PATH.replace(':id', created.id);
    for (let i = 1; i < uploadedUrls.length; i++) {
      const url = uploadedUrls[i];
      try {
        await xanoRequest(relPath, { method: 'POST', body: { url }, kind: 'api' });
      } catch (_) {}
    }
  }
  return created;
}

export async function updateProduct(id, payload) {
  const { imageFile = null, images = [], ...fields } = payload;
  let uploadedUrls = [];
  let rawList = [];
  const files = [...(images || [])];
  if (imageFile) files.push(imageFile);

  if (files.length) {
    try {
      const uploadPromises = files.map(async (f) => {
        const fd = new FormData();
        fd.append(UPLOAD_FIELD, f);
        return xanoRequest(UPLOAD_PATH, { method: 'POST', body: fd, kind: 'api' });
      });

      const results = await Promise.all(uploadPromises);

      results.forEach(res => {
        if (Array.isArray(res)) {
          rawList.push(...res);
        } else if (res?.images && Array.isArray(res.images)) {
          rawList.push(...res.images);
        } else if (res?.content && Array.isArray(res.content)) {
          rawList.push(...res.content);
        } else {
          rawList.push(res);
        }
      });

      uploadedUrls = rawList.map((item) => {
        let url = item?.url || item?.path || item?.file?.path || item;
        if (typeof url === 'string' && url.startsWith('/')) {
          const origin = new URL(import.meta.env.VITE_XANO_API_BASE).origin;
          url = `${origin}${url}`;
        }
        return url;
      });
    } catch (e) {
      console.error('Upload error in update:', e);
    }
  }

  // Actualizamos 'images'
  const finalImages = rawList.length > 0 ? rawList : uploadedUrls;
  const patchBody = { ...fields };
  if (finalImages.length > 0) {
    patchBody.images = finalImages;
  }

  const updated = await xanoRequest(`/product/${id}`, { method: 'PATCH', body: patchBody, kind: 'api' });

  // Si hay endpoint relacional, agregamos las nuevas imágenes
  if (PRODUCT_IMAGES_REL_PATH && uploadedUrls.length > 0) {
    const relPath = PRODUCT_IMAGES_REL_PATH.replace(':id', id);
    // Si subimos varias, tratamos de agregar todas (o las que no sean la principal si así se desea)
    // Aquí agregamos TODAS las subidas como adicionales para asegurar que estén.
    for (const url of uploadedUrls) {
      try {
        await xanoRequest(relPath, { method: 'POST', body: { url }, kind: 'api' });
      } catch (_) {}
    }
  }

  return updated;
}

export async function deleteProduct(id) {
  return xanoRequest(`/product/${id}`, { method: 'DELETE', kind: 'api' });
}