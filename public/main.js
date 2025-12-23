const loadUserBtn = document.getElementById('loadUserBtn');
const userCard = document.getElementById('userCard');
const countryCard = document.getElementById('countryCard');
const exchangeCard = document.getElementById('exchangeCard');
const newsCard = document.getElementById('newsCard');
const errorDiv = document.getElementById('error');

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json();
}

function showError(message) {
  errorDiv.textContent = message;
}

function clearError() {
  errorDiv.textContent = '';
}

function renderUser(user) {
  userCard.innerHTML = `
    <h2>User Info</h2>
    <div class="user-card">
      <img src="${user.picture}" alt="Profile picture" />
      <div>
        <p><span class="label">Name:</span> ${user.firstName} ${user.lastName}</p>
        <p><span class="label">Gender:</span> ${user.gender}</p>
        <p><span class="label">Age:</span> ${user.age}</p>
        <p><span class="label">Date of birth:</span> ${new Date(user.dob).toLocaleDateString()}</p>
        <p><span class="label">Location:</span> ${user.city}, ${user.country}</p>
        <p><span class="label">Address:</span> ${user.address}</p>
      </div>
    </div>
  `;
}

function renderCountry(country) {
  const languagesText = (country.languages || []).join(', ') || 'N/A';
  countryCard.innerHTML = `
    <h2>Country Info</h2>
    <p><span class="label">Country:</span> ${country.name}</p>
    <p><span class="label">Capital:</span> ${country.capital}</p>
    <p><span class="label">Official language(s):</span> ${languagesText}</p>
    <p><span class="label">Currency:</span> ${country.currency.code} - ${country.currency.name}</p>
    ${country.flag ? `<img src="${country.flag}" alt="Flag of ${country.name}" style="max-width: 150px; margin-top: 8px;" />` : ''}
  `;
}

function renderExchange(exchange) {
  exchangeCard.innerHTML = `
    <h2>Exchange Rates</h2>
    <p>1 ${exchange.base} = ${exchange.usdRate} USD</p>
    <p>1 ${exchange.base} = ${exchange.kztRate} KZT</p>
  `;
}

function renderNews(news) {
  const articles = news.articles || [];
  if (articles.length === 0) {
    newsCard.innerHTML = `
      <h2>News Headlines</h2>
      <p>No news found for ${news.countryName}.</p>
    `;
    return;
  }

  let html = `<h2>News Headlines for ${news.countryName}</h2>`;
  articles.forEach((a) => {
    html += `
      <div class="news-item">
        <p><span class="label">Title:</span> ${a.title}</p>
        ${a.image ? `<img src="${a.image}" alt="News image" />` : ''}
        <p>${a.description || ''}</p>
        <p><a href="${a.url}" target="_blank">Read full article</a></p>
      </div>
    `;
  });
  newsCard.innerHTML = html;
}

loadUserBtn.addEventListener('click', async () => {
  clearError();
  userCard.innerHTML = '<h2>User Info</h2><p>Loading user...</p>';
  countryCard.innerHTML = '<h2>Country Info</h2><p>Waiting for user data...</p>';
  exchangeCard.innerHTML = '<h2>Exchange Rates</h2><p>Waiting for currency data...</p>';
  newsCard.innerHTML = '<h2>News Headlines</h2><p>Waiting for country data...</p>';

  try {
    const user = await fetchJson('/api/random-user');
    renderUser(user);

    countryCard.innerHTML = '<h2>Country Info</h2><p>Loading country info...</p>';
    const country = await fetchJson(`/api/country-info?country=${encodeURIComponent(user.country)}`);
    renderCountry(country);

    exchangeCard.innerHTML = '<h2>Exchange Rates</h2><p>Loading exchange rates...</p>';
    const exchange = await fetchJson(`/api/exchange?currency=${encodeURIComponent(country.currency.code)}`);
    renderExchange(exchange);

    newsCard.innerHTML = '<h2>News Headlines</h2><p>Loading news...</p>';
    const news = await fetchJson(`/api/news?countryName=${encodeURIComponent(country.name)}`);
    renderNews(news);

  } catch (err) {
    console.error(err);
    showError('Something went wrong while loading data.');
  }
});