// This is the new, updated JavaScript for your project.
// It replaces the mock analysis with a real API call.

// --- API Configuration ---
// IMPORTANT: Paste your Plant.id API key here.
const PLANT_ID_API_KEY = "6JhggkK428z2uYh6IehqQyjSFZnEew81p9DcZSxRnURMpFFXtj";
const PLANT_ID_API_URL = "https://plant.id/api/v3/identification";

// --- Authentication & Dashboard Logic ---
function handleLogin(event) {
    event.preventDefault();

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const roleInput = document.getElementById('loginRole');

    const email = emailInput?.value;
    const password = passwordInput?.value;
    const role = roleInput?.value;

    // Hardcoded credentials for demonstration
    if (email === 'farmer@agrovision.com' && password === 'password' && role === '👨‍🌾 Farmer') {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userRole', 'farmer');
        window.location.href = 'index.html';
    } else {
        showMessage('Invalid credentials or role. Please try again.', true);
    }
}

function handleLogout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    window.location.href = 'index.html';
}

// --- Helper Functions ---
function showMessage(message, isError = false) {
    const messageModal = document.getElementById('message-modal');
    const messageText = document.getElementById('message-text');

    if (!messageModal || !messageText) return;
    messageText.textContent = message;
    messageModal.className = `fixed bottom-4 right-4 p-4 rounded-lg shadow-lg transition-all duration-500 show ${isError ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`;
    setTimeout(() => {
        messageModal.classList.remove('show');
    }, 3000);
}

function showLoading(show) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (!loadingOverlay) return;
    if (show) {
        loadingOverlay.classList.remove('hidden');
    } else {
        loadingOverlay.classList.add('hidden');
    }
}

// --- Dashboard Functionality ---
async function handleAnalyze() {
    const imageInputs = [
        document.getElementById('stage1'), document.getElementById('stage2'), document.getElementById('stage3'),
        document.getElementById('stage4'), document.getElementById('stage5'), document.getElementById('stage6'),
        document.getElementById('stage7'), document.getElementById('stage8'),
    ];
    const visualizationsDiv = document.getElementById('visualizations');
    const resultsSection = document.getElementById('results-section');
    const summaryTextP = document.getElementById('summaryText');
    const uploadedFiles = imageInputs.filter(input => input?.files?.length > 0);

    if (uploadedFiles.length === 0) {
        showMessage('Please upload at least one image to begin analysis.', true);
        return;
    }

    if(PLANT_ID_API_KEY === "YOUR_API_KEY_HERE" || !PLANT_ID_API_KEY) {
        showMessage("Please add your Plant.id API key to the script.", true);
        return;
    }

    showLoading(true);
    if(visualizationsDiv) visualizationsDiv.innerHTML = '';
    if(resultsSection) resultsSection.classList.add('hidden');

    try {
        const filePromises = uploadedFiles.map(input => {
            const file = input.files[0];
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64string = reader.result;
                    // Safely remove the "data:image/jpeg;base64," part
                    const base64Data = base64string.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
                    resolve(base64Data);
                };
                reader.onerror = error => reject(error);
                reader.readAsDataURL(file);
            });
        });

        const encodedImages = await Promise.all(filePromises);

        const response = await fetch(PLANT_ID_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Api-Key': PLANT_ID_API_KEY,
            },
            body: JSON.stringify({
                images: encodedImages,
                health: 'all',
            }),
        });

        if (!response.ok) {
            const textError = await response.text();
            throw new Error(textError || 'Analysis failed. Please check your API key and network connection.');
        }

        const resultData = await response.json();
        
        if (!resultData || !resultData.results || resultData.results.length === 0) {
            throw new Error('Analysis could not be completed. Please try a different image.');
        }

        let analysisResults = [];
        let summaryParts = [];
        
        resultData.results.forEach(result => {
            const assessment = result.health_assessment;
            
            const healthStatus = assessment && assessment.is_healthy && assessment.is_healthy.binary ? "Healthy" : "Unhealthy";
            const disease = (assessment && !assessment.is_healthy.binary && assessment.diseases && assessment.diseases[0]) ? assessment.diseases[0].name : "No visible issues detected.";
            const recommendations = (assessment && !assessment.is_healthy.binary && assessment.diseases && assessment.diseases[0]) ? assessment.diseases[0].treatment.api : "Maintain current crop care practices.";

            analysisResults.push({
                status: healthStatus,
                issue: disease,
                recommendations: recommendations,
            });

            summaryParts.push(`${healthStatus === "Healthy" ? "Your crop is healthy." : `We detected ${disease}.`}`);
        });

        analysisResults.forEach(result => {
            const div = document.createElement('div');
            div.className = 'p-4 rounded-lg bg-yellow-50 border border-yellow-200';
            div.innerHTML = `<h5 class="font-bold text-yellow-800">Status: ${result.status}</h5>
                             <p class="text-gray-600">Issue: ${result.issue}</p>
                             <p class="text-gray-600">Recommendations: ${result.recommendations}</p>`;
            if(visualizationsDiv) visualizationsDiv.appendChild(div);
        });

        if(summaryTextP) summaryTextP.textContent = summaryParts.join(' ');
        
        if(resultsSection) resultsSection.classList.remove('hidden');
        showMessage('Analysis complete!');

    } catch (error) {
        showMessage(`Error: ${error.message}`, true);
    } finally {
        showLoading(false);
    }
}

function setupDashboardEventListeners() {
    const imageInputs = [
        document.getElementById('stage1'), document.getElementById('stage2'), document.getElementById('stage3'),
        document.getElementById('stage4'), document.getElementById('stage5'), document.getElementById('stage6'),
        document.getElementById('stage7'), document.getElementById('stage8'),
    ];
    const previewImages = [
        document.getElementById('preview1'), document.getElementById('preview2'), document.getElementById('preview3'),
        document.getElementById('preview4'), document.getElementById('preview5'), document.getElementById('preview6'),
        document.getElementById('preview7'), document.getElementById('preview8'),
    ];

    imageInputs.forEach((input, index) => {
        input?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    if (previewImages[index]) {
                        previewImages[index].src = event.target.result;
                        previewImages[index].classList.remove('hidden');
                    }
                }
                reader.readAsDataURL(file);
            }
        });
    });
    document.getElementById('analyzeBtn')?.addEventListener('click', handleAnalyze);
}

function renderApp() {
    const mainContentDiv = document.getElementById('main-content');
    const authLinksNav = document.getElementById('auth-links');
    const userLinksNav = document.getElementById('user-links');
    const logoutBtn = document.getElementById('logoutBtn');

    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (isLoggedIn) {
        if (mainContentDiv) {
            mainContentDiv.innerHTML = `
                <main class="flex-grow flex items-center justify-center p-4">
                    <div id="dashboard-section" class="w-full max-w-7xl">
                        <div class="bg-white/10 p-6 rounded-lg shadow-xl backdrop-blur-md text-white">
                            <h2 class="text-4xl font-bold mb-2">Welcome Farmer!</h2>
                            <p class="text-lg text-gray-200 mb-6">User ID: <span id="userInfo" class="font-mono">farmer@agrovision.com</span></p>
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                <div class="col-span-1">
                                    <label for="stage1" class="block text-sm font-medium mb-1">Stage 1</label>
                                    <input type="file" id="stage1" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview1" src="https://placehold.co/300x200/50c878/FFF?text=Stage+1" alt="Stage 1 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage2" class="block text-sm font-medium mb-1">Stage 2</label>
                                    <input type="file" id="stage2" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview2" src="https://placehold.co/300x200/50c878/FFF?text=Stage+2" alt="Stage 2 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage3" class="block text-sm font-medium mb-1">Stage 3</label>
                                    <input type="file" id="stage3" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview3" src="https://placehold.co/300x200/50c878/FFF?text=Stage+3" alt="Stage 3 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage4" class="block text-sm font-medium mb-1">Stage 4</label>
                                    <input type="file" id="stage4" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview4" src="https://placehold.co/300x200/50c878/FFF?text=Stage+4" alt="Stage 4 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage5" class="block text-sm font-medium mb-1">Stage 5</label>
                                    <input type="file" id="stage5" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview5" src="https://placehold.co/300x200/50c878/FFF?text=Stage+5" alt="Stage 5 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage6" class="block text-sm font-medium mb-1">Stage 6</label>
                                    <input type="file" id="stage6" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview6" src="https://placehold.co/300x200/50c878/FFF?text=Stage+6" alt="Stage 6 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage7" class="block text-sm font-medium mb-1">Stage 7</label>
                                    <input type="file" id="stage7" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview7" src="https://placehold.co/300x200/50c878/FFF?text=Stage+7" alt="Stage 7 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                                <div class="col-span-1">
                                    <label for="stage8" class="block text-sm font-medium mb-1">Stage 8</label>
                                    <input type="file" id="stage8" class="w-full text-white bg-gray-700 rounded-lg file:p-2 file:border-none file:rounded-lg file:bg-green-600 file:text-white hover:file:bg-green-700">
                                    <img id="preview8" src="https://placehold.co/300x200/50c878/FFF?text=Stage+8" alt="Stage 8 Preview" class="mt-2 w-full rounded-lg">
                                </div>
                            </div>
                            <div class="flex justify-center">
                                <button id="analyzeBtn" class="bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-bold py-3 px-8 rounded-lg shadow-lg transition-all">
                                    Analyze My Crops
                                </button>
                            </div>
                            <div id="results-section" class="mt-8 hidden">
                                <h3 class="text-3xl font-bold mb-4">Analysis Results</h3>
                                <div id="visualizations" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"></div>
                                <div class="p-6 rounded-lg bg-gray-800/50">
                                    <h4 class="text-2xl font-bold mb-2 text-yellow-400">AI Summary & Recommendations</h4>
                                    <p id="summaryText" class="text-gray-300 leading-relaxed"></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            `;
            authLinksNav?.classList.add('hidden');
            userLinksNav?.classList.remove('hidden');
            setupDashboardEventListeners();
            if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
        }
    } else {
        if (mainContentDiv) {
            mainContentDiv.innerHTML = `
                <section class="hero">
                    <div class="overlay up">
                        <h2>Empowering Farmers, Through</h2>
                        <p>Crop Monitoring System for Wheat Crops</p>
                    </div>
                </section>
            `;
            authLinksNav?.classList.remove('hidden');
            userLinksNav?.classList.add('hidden');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const pageName = window.location.pathname.split('/').pop();
    if (pageName === 'login.html') {
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', handleLogin);
        }
    } else if (pageName === 'index.html' || pageName === '') {
        renderApp();
    }
});