import { initialProperties } from '../data/mockProperties';

const STORAGE_KEY = 'prophet_estate_properties';

const getStoredProperties = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProperties));
    return initialProperties;
  }
  return JSON.parse(stored);
};

const saveStoredProperties = (properties) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
};

export async function getProperties() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getStoredProperties());
    }, 600);
  });
}

export async function createProperty(property) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const properties = getStoredProperties();
      const newProp = {
        ...property,
        id: `prop-${Date.now()}`,
        imageUrl: property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80"
      };
      properties.unshift(newProp);
      saveStoredProperties(properties);
      resolve(newProp);
    }, 800);
  });
}

export async function updateProperty(id, updatedData) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const properties = getStoredProperties();
      const index = properties.findIndex(p => p.id === id);
      if (index === -1) {
        reject(new Error("Property not found"));
        return;
      }
      properties[index] = { ...properties[index], ...updatedData };
      saveStoredProperties(properties);
      resolve(properties[index]);
    }, 800);
  });
}

export async function deleteProperty(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let properties = getStoredProperties();
      const index = properties.findIndex(p => p.id === id);
      if (index === -1) {
        reject(new Error("Property not found"));
        return;
      }
      properties = properties.filter(p => p.id !== id);
      saveStoredProperties(properties);
      resolve({ success: true, id });
    }, 600);
  });
}

const BACKEND_URL = "http://localhost:8000";

export async function predictPrice(payload) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sqft_living: Number(payload.sqft_living),
        bedrooms: Number(payload.bedrooms),
        bathrooms: Number(payload.bathrooms),
        view: Number(payload.view),
        waterfront: Number(payload.waterfront)
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned error status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Backend connection failed:", error);
    throw new Error("Backend server is offline or unreachable. Please start the FastAPI backend service.");
  }
}
