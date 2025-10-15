// This file is intentionally left blank.
document.addEventListener('DOMContentLoaded', async () => {
  const propertyList = document.getElementById('property-list');
  propertyList.innerHTML = '<p>Loading properties...</p>';
  try {
    const response = await fetch('/api/properties');
    if (!response.ok) throw new Error('Network response was not ok');
    const properties = await response.json();
    if (!Array.isArray(properties) || properties.length === 0) {
      propertyList.innerHTML = '<p>No properties found.</p>';
      return;
    }
    propertyList.innerHTML = '';
    for (const property of properties) {
      const propertyDiv = document.createElement('div');
      propertyDiv.className = 'property';
      propertyDiv.innerHTML = `
        <h3>${property.name}</h3>
        <p>${property.description ?? ''}</p>
        <p><strong>Address:</strong> ${property.address}, ${property.city}, ${property.state} ${property.zip_code}</p>
        <p><strong>Price:</strong> $${Number(property.price).toLocaleString()}</p>
      `;
      propertyList.appendChild(propertyDiv);
    }
  } catch (error) {
    console.error('Error fetching properties:', error);
    propertyList.innerHTML = '<p>Failed to load properties.</p>';
  }
});