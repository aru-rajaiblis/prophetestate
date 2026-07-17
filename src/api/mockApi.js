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

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (error) {
    console.warn("Backend API offline, falling back to local simulation:", error);
  }

  // Fallback to local simulation if server is offline or fails
  return new Promise((resolve) => {
    setTimeout(() => {
      const { sqft_living, bedrooms, bathrooms, view, waterfront } = payload;
      
      const basePrice = Number(sqft_living) * 265;
      const bedValue = Number(bedrooms) * 18000;
      const bathValue = Number(bathrooms) * 22000;
      const viewMultiplier = 1 + (Number(view) * 0.08); // up to +32%
      const waterfrontPremium = Number(waterfront) === 1 ? 180000 : 0;
      
      let estimated = (basePrice + bedValue + bathValue + waterfrontPremium) * viewMultiplier;
      
      const variance = (Math.random() * 0.06) - 0.03;
      estimated = estimated * (1 + variance);
      
      estimated = Math.round(estimated / 100) * 100;
      
      resolve({
        estimated_price: estimated,
        sqft_living: Number(sqft_living),
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        view: Number(view),
        waterfront: Number(waterfront),
        is_mock: true
      });
    }, 1200);
  });
}
