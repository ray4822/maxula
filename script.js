// script.js
let allProducts = [];
let currentSlide = 0;

// 1. جلب البيانات من Supabase
async function listenToProducts() {
    try {
        // استعملنا window.supabaseClient لضمان الربط مع ملف setup
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('id', { ascending: false }); // الترتيب حسب الـ ID أو التاريخ

        if (error) {
            console.error("Error fetching products:", error.message);
            return;
        }

        if (data) {
            allProducts = data;
            renderProducts(allProducts);
            console.log("البيانات تصبت بنجاح في الـ Index:", data);
        }
    } catch (err) {
        console.error("خطأ غير متوقع:", err);
    }
}

// 2. عرض العقارات في الصفحة
function renderProducts(products) {
    const list = document.getElementById('product-list');
    if (!list) return;

    if (products.length === 0) {
        list.innerHTML = "<p style='text-align:center; width:100%;'>Aucun bien trouvé.</p>";
        return;
    }

    list.innerHTML = products.map(p => `
        <div class="product-card" onclick="openDetail('${p.id}')">
            <img src="${p.images && p.images.length > 0 ? p.images[0] : 'https://via.placeholder.com/400x300'}" alt="${p.name}">
            <div class="card-info">
                <span class="badge">${p.category}</span>
                <h4>${p.name}</h4>
                <p>📍 ${p.address}</p>
                <p class="price-tag">${p.price} DT ${p.category === 'Location' ? '/ Mois' : ''}</p>
            </div>
        </div>`).join('');
}

// 3. الفلترة (البحث)
function filterProducts() {
    const cat = document.getElementById('categoryFilter').value;
    const addr = document.getElementById('addressSearch').value.toLowerCase();
    const min = parseFloat(document.getElementById('minPrice').value) || 0;
    const max = parseFloat(document.getElementById('maxPrice').value) || Infinity;

    const filtered = allProducts.filter(p => {
        const matchesCategory = (cat === "all" || p.category === cat);
        const matchesAddress = (p.address && p.address.toLowerCase().includes(addr));
        const matchesPrice = (p.price >= min && p.price <= max);
        return matchesCategory && matchesAddress && matchesPrice;
    });
    renderProducts(filtered);
}

// 4. Modal التفاصيل عند الضغط على عقار
window.openDetail = function(id) {
    const p = allProducts.find(item => item.id == id);
    if (!p) return;

    const container = document.querySelector('.modal-content');
    const imagesHtml = p.images ? p.images.map(img => `<img src="${img}" style="width:100%; margin-bottom:10px; border-radius:8px;">`).join('') : '';

    container.innerHTML = `
        <span onclick="closeModal()" class="close-modal">&times;</span>
        <div class="image-gallery" style="max-height: 400px; overflow-y: auto;">${imagesHtml}</div>
        <div class="details-grid">
            <div>
                <h2 style="color: rgb(54, 45, 46);">${p.name}</h2>
                <p style="color: #726363;">📍 ${p.address}</p>
                <hr style="margin: 15px 0; border: 0; border-top: 1px solid #eee;">
                <p style="white-space: pre-line; line-height: 1.6;">${p.description || 'Pas de description.'}</p>
            </div>
            <div class="contact-box" style="background: #f9f9f9; padding: 20px; border-radius: 10px; text-align: center;">
                <h3 class="price-detail" style="color: #e67e22; font-size: 24px; margin-bottom: 15px;">${p.price} DT</h3>
                <a href="tel:+216209907168" style="text-decoration: none;">
                    <button class="btn-contact" style="background: #27ae60; color: white; border: none; padding: 12px 20px; border-radius: 5px; cursor: pointer; width: 100%;">
                        📞 Appeler l'agence
                    </button>
                </a>
            </div>
        </div>`;
    document.getElementById('order-modal').style.display = 'flex';
};

window.closeModal = function() { 
    document.getElementById('order-modal').style.display = 'none'; 
};

// 5. Slider (تأكد أن عندك عناصر بـ class="slide" في HTML)
function changeSlide(dir) {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;

    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + dir + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
}

// تشغيل جلب البيانات والـ Slider
document.addEventListener('DOMContentLoaded', () => {
    listenToProducts();
    const slides = document.querySelectorAll('.slide');
    if (slides.length > 0) {
        setInterval(() => changeSlide(1), 5000);
    }
});