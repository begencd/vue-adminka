export const getQueryURL = (
  baseUrl: string,
  data: Record<string, any> = {}
): string => {
  const filteredData: Record<string, any> = Object.entries(data).reduce(
    (acc: Record<string, any>, [key, value]) => {
      if (
        value !== undefined &&
        ((typeof value === "string" && value !== "") ||
          (typeof value === "number" && value !== 0) ||
          typeof value === "boolean" ||
          (typeof value === "object" && Object.keys(value).length > 0))
      ) {
        acc[key] = value;
      }
      return acc;
    },
    {}
  );

  if (Object.keys(filteredData).length === 0) {
    return baseUrl;
  }

  const params = new URLSearchParams(filteredData).toString();

  return `${baseUrl}?${params}`;
};

export const removeUndefinedValues = (data: any): any => {
  if (data instanceof FormData) {
    const newFormData = new FormData();
    for (const [key, value] of data.entries()) {
      if (value !== undefined && value !== "undefined") {
        newFormData.append(key, value);
      }
    }
    return newFormData;
  }
  return Object.fromEntries(
    Object.entries(data).filter(([_, value]) => value !== undefined)
  );
};

export const isEmptyObject = (obj: any) => {
  if (obj === null) return false;
  return Object.keys(obj).length === 0;
};

export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

export function getRelativeMediaPath(url: string): string {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.pathname.slice(1);
  } catch (error) {
    console.error("Geçersiz URL:", url);
    return url;
  }
}

export const isNumeric = (value: string) => /^\d+$/.test(value);

export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
      timeout = null;
    }, wait);
  };
};
