document.addEventListener('DOMContentLoaded', () => {
    // Chat widget toggle
    const chatToggle = document.getElementById('chatToggle');
    const chatWindow = document.getElementById('chatWindow');

    chatToggle.addEventListener('click', () => {
        chatWindow.classList.toggle('hidden');
    });

    // Upload zone interaction
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');

    if (uploadZone && fileInput) {
        uploadZone.addEventListener('click', () => {
            fileInput.click();
        });

        const identifyBtn = document.getElementById('identifyBtn');
        if (identifyBtn) {
            identifyBtn.addEventListener('click', () => {
                fileInput.click();
            });
        }

        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--primary)';
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--glass-border)';
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--glass-border)';
            const files = e.dataTransfer.files;
            if(files.length > 0) {
                alert(`File ${files[0].name} uploaded for AI analysis!`);
            }
        });

        fileInput.addEventListener('change', () => {
            if(fileInput.files.length > 0) {
                alert(`File ${fileInput.files[0].name} uploaded for AI analysis!`);
            }
        });
    }

    // Fetch and display breeds from local database
    fetchBreedsFromDatabase();
});

// Function to fetch breeds from our local Node.js API (MySQL database)
async function fetchBreedsFromDatabase() {
    const grid = document.getElementById('breedGrid');
    if (!grid) return;
    
    try {
        const response = await fetch('/api/breeds');
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        let breeds = await response.json();
        
        // [DEMO PURPOSE] Tạm thời nhân bản danh sách lên 10 lần (30 con chó) 
        // để có nhiều dữ liệu test giao diện và thanh cuộn.
        const originalBreeds = [...breeds];
        for(let i = 0; i < 9; i++) {
            breeds = breeds.concat(originalBreeds);
        }

        grid.innerHTML = ''; // Clear loading state
        
        if (breeds.length === 0) {
            grid.innerHTML = '<p>No breeds found in the database.</p>';
            return;
        }
        
        // Populate grid
        breeds.forEach((breed, index) => {
            const card = document.createElement('div');
            // Adding a small delay to the transition based on index to create a cascading load effect
            card.className = 'breed-card';
            card.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.05}s`;
            card.style.opacity = '0'; // Initial state for animation
            
            card.innerHTML = `
                <div class="breed-image-new"></div>
                <div class="breed-name-bar">
                    <h3>${breed.name}</h3>
                </div>
                <div class="breed-hover-overlay">
                    <div class="overlay-details">
                        <p><i class="fa-solid fa-earth-americas highlight"></i> <strong>Origin:</strong> <br>${breed.origin}</p>
                        <p><i class="fa-solid fa-heart-pulse highlight"></i> <strong>Life:</strong> <br>${breed.life_expectancy}</p>
                        <p><i class="fa-solid fa-paw highlight"></i> <strong>Behavior:</strong> <br>${breed.behavior}</p>
                    </div>
                </div>
            `;
            
            grid.appendChild(card);

            // Fetch real dog image asynchronously
            fetchDogImage(breed.name).then(imgUrl => {
                const imgDiv = card.querySelector('.breed-image-new');
                if (imgDiv) {
                    imgDiv.style.backgroundImage = `url('${imgUrl}')`;
                }
            });
        });
        
    } catch (error) {
        console.error("Failed to fetch breeds:", error);
        grid.innerHTML = `<div class="error-state">Failed to load data from database. Make sure server is running and database is set up. Error: ${error.message}</div>`;
    }
}

// Helper function to get image from Dog API
async function fetchDogImage(breedName) {
    try {
        let endpoint = 'breeds/image/random'; // default random dog
        const nameLower = breedName.toLowerCase();
        
        // Match our demo data to specific Dog API endpoints
        if (nameLower.includes('retriever')) endpoint = 'breed/retriever/images/random';
        else if (nameLower.includes('husky')) endpoint = 'breed/husky/images/random';
        else if (nameLower.includes('pug')) endpoint = 'breed/pug/images/random';
        
        const res = await fetch(`https://dog.ceo/api/${endpoint}`);
        const data = await res.json();
        
        if (data.status === 'success') {
            return data.message;
        }
    } catch (e) {
        console.error('Failed to fetch from Dog API', e);
    }
    // Reliable fallback image if API fails
    return 'https://images.dog.ceo/breeds/retriever-golden/n02099601_3004.jpg';
}
