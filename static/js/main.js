document.addEventListener('DOMContentLoaded', () => {
    // State Variables
    let allReleases = [];
    let activeCategory = 'all';
    let searchQuery = '';
    let selectedRelease = null;

    // DOM Elements
    const timeline = document.getElementById('timeline');
    const searchInput = document.getElementById('search-input');
    const categoryFilters = document.getElementById('category-filters');
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshIcon = document.getElementById('refresh-icon');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const errorMsg = document.getElementById('error-msg');
    const emptyState = document.getElementById('empty-state');
    const retryBtn = document.getElementById('retry-btn');

    // Tweet Modal Elements
    const tweetModal = document.getElementById('tweet-modal');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCountSpan = document.getElementById('char-count');
    const progressCircle = document.getElementById('progress-circle');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const tweetSubmitBtn = document.getElementById('tweet-submit-btn');

    // Circular Progress Ring Settings
    const circleRadius = 9;
    const circleCircumference = 2 * Math.PI * circleRadius;
    if (progressCircle) {
        progressCircle.style.strokeDasharray = `${circleCircumference} ${circleCircumference}`;
        progressCircle.style.strokeDashoffset = circleCircumference;
    }

    // Initialize Page
    fetchReleases();

    // Event Listeners
    refreshBtn.addEventListener('click', fetchReleases);
    retryBtn.addEventListener('click', fetchReleases);
    
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderReleases();
    });

    categoryFilters.addEventListener('click', (e) => {
        const targetPill = e.target.closest('.pill');
        if (!targetPill) return;

        // Update active class
        categoryFilters.querySelectorAll('.pill').forEach(pill => pill.classList.remove('active'));
        targetPill.classList.add('active');

        activeCategory = targetPill.getAttribute('data-category');
        renderReleases();
    });

    // Close Modal Events
    closeModalBtn.addEventListener('click', closeTweetModal);
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) closeTweetModal();
    });

    // Handle Textarea Input (Character Counter & Circle Ring)
    tweetTextarea.addEventListener('input', () => {
        const textLength = tweetTextarea.value.length;
        charCountSpan.textContent = textLength;

        if (progressCircle) {
            const progress = Math.min(textLength / 280, 1);
            const offset = circleCircumference - (progress * circleCircumference);
            progressCircle.style.strokeDashoffset = offset;

            // Change progress bar color based on character counts
            if (textLength >= 280) {
                progressCircle.style.stroke = '#f43f5e'; // Red
            } else if (textLength >= 260) {
                progressCircle.style.stroke = '#eab308'; // Amber
            } else {
                progressCircle.style.stroke = '#1d9bf0'; // Twitter Blue
            }
        }
    });

    // Post to Twitter/X
    tweetSubmitBtn.addEventListener('click', () => {
        const tweetText = tweetTextarea.value.trim();
        if (!tweetText) return;

        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
        window.open(twitterUrl, '_blank', 'noopener,noreferrer');
        closeTweetModal();
    });

    // Fetch Release Notes from Backend Flask API
    function fetchReleases() {
        showState('loading');
        refreshIcon.classList.add('spinning');
        refreshBtn.disabled = true;

        fetch('/api/releases')
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (data.success) {
                    allReleases = data.releases;
                    renderReleases();
                    showState('timeline');
                } else {
                    throw new Error(data.error || 'Failed to fetch release notes.');
                }
            })
            .catch(err => {
                console.error('Error fetching release notes:', err);
                errorMsg.textContent = err.message || 'Could not reach server or retrieve feed.';
                showState('error');
            })
            .finally(() => {
                refreshIcon.classList.remove('spinning');
                refreshBtn.disabled = false;
            });
    }

    // Render Timeline Items based on filters and search queries
    function renderReleases() {
        timeline.innerHTML = '';

        const filtered = allReleases.filter(item => {
            const matchCategory = activeCategory === 'all' || item.category.toLowerCase() === activeCategory;
            const matchSearch = !searchQuery || 
                                item.date.toLowerCase().includes(searchQuery) ||
                                item.category.toLowerCase().includes(searchQuery) ||
                                item.content_text.toLowerCase().includes(searchQuery);
            return matchCategory && matchSearch;
        });

        if (filtered.length === 0) {
            showState('empty');
            return;
        }

        showState('timeline');

        filtered.forEach(item => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.setAttribute('data-cat', item.category.toLowerCase());

            timelineItem.innerHTML = `
                <div class="timeline-node"></div>
                <div class="card-content">
                    <div class="card-meta">
                        <span class="date-badge">
                            <i class="fa-regular fa-calendar"></i>
                            ${item.date}
                        </span>
                        <span class="type-badge">${item.category}</span>
                    </div>
                    <div class="release-desc">
                        ${item.content_html}
                    </div>
                    <div class="card-actions">
                        <button class="btn-card-tweet" data-id="${item.id}">
                            <i class="fa-brands fa-x-twitter"></i>
                            <span>Tweet Update</span>
                        </button>
                    </div>
                </div>
            `;

            // Attach Twitter Button Event
            const tweetBtn = timelineItem.querySelector('.btn-card-tweet');
            tweetBtn.addEventListener('click', () => openTweetModal(item));

            timeline.appendChild(timelineItem);
        });
    }

    // Manage visibility of different view states
    function showState(state) {
        loadingState.classList.add('hidden');
        errorState.classList.add('hidden');
        emptyState.classList.add('hidden');
        timeline.classList.add('hidden');

        if (state === 'loading') {
            loadingState.classList.remove('hidden');
        } else if (state === 'error') {
            errorState.classList.remove('hidden');
        } else if (state === 'empty') {
            emptyState.classList.remove('hidden');
        } else if (state === 'timeline') {
            timeline.classList.remove('hidden');
        }
    }

    // Open Tweet Composer Dialog
    function openTweetModal(release) {
        selectedRelease = release;
        
        // Structure a professional but exciting tweet.
        // BigQuery Release Notes often contain links or deep context.
        let cleanText = release.content_text;
        
        // Trim double spaces or newlines to make it compact
        cleanText = cleanText.replace(/\s+/g, ' ').trim();
        
        // Truncate to match X character limit (280) including handles and links
        const prefix = `BigQuery [${release.category}] (${release.date}): `;
        const hashtags = `\n\n#BigQuery #GoogleCloud`;
        const link = release.link ? `\nLink: ${release.link}` : '';
        
        const reservedLength = prefix.length + hashtags.length + link.length;
        const maxTextLength = 280 - reservedLength - 5; // offset buffer
        
        let bodyText = cleanText;
        if (bodyText.length > maxTextLength) {
            bodyText = bodyText.substring(0, maxTextLength).trim() + '...';
        }
        
        const fullTweetText = `${prefix}${bodyText}${link}${hashtags}`;
        
        tweetTextarea.value = fullTweetText;
        
        // Trigger manual input to calculate character limits and render progress ring
        tweetTextarea.dispatchEvent(new Event('input'));

        tweetModal.classList.add('active');
        tweetTextarea.focus();
    }

    // Close Tweet Composer Dialog
    function closeTweetModal() {
        tweetModal.classList.remove('active');
        selectedRelease = null;
    }
});
