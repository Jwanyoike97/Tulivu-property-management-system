// This file is intentionally left blank.
document.addEventListener("DOMContentLoaded", () => {
    fetch('/api/properties')
        .then(response => response.json())
        .then(properties => {
            const propertyList = document.getElementById('property-list');
            properties.forEach(property => {
                const propertyDiv = document.createElement('div');
                propertyDiv.className = 'property';
                propertyDiv.innerHTML = `
                    <h3>${property.name}</h3>
                    <p>${property.description}</p>
                    <p>Price: $${property.price}</p>
                `;
                propertyList.appendChild(propertyDiv);
            });
        })
        .catch(error => console.error('Error fetching properties:', error));
});