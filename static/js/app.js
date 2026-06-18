document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const btnRefresh = document.getElementById('btn-refresh');
    const refreshText = document.getElementById('refresh-text');
    const spinner = document.getElementById('spinner');
    
    const statTotalNotes = document.getElementById('stat-total-notes');
    const statLastChecked = document.getElementById('stat-last-checked');
    
    const searchInput = document.getElementById('search-query');
    const filterType = document.getElementById('filter-type');
    
    const feedContainer = document.getElementById('releases-feed');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const errorMsg = document.getElementById('error-msg');
    const btnRetry = document.getElementById('btn-retry');
    const emptyState = document.getElementById('empty-state');
    
    // Modal DOM Elements
    const tweetModal = document.getElementById('tweet-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelTweet = document.getElementById('btn-cancel-tweet');
    const btnPublishTweet = document.getElementById('btn-publish-tweet');
    const tweetContent = document.getElementById('tweet-content');
    const charCounter = document.getElementById('char-counter');
    const modalSourceTitle = document.getElementById('modal-source-title');
    const modalSourceSnippet = document.getElementById('modal-source-snippet');
    
    let allReleases = []; // Stores all fetched release notes
    let filteredReleases = []; // Stores currently filtered release notes
    
    // Initialize
    fetchReleases();
    
    // Event Listeners
    btnRefresh.addEventListener('click', fetchReleases);
    btnRetry.addEventListener('click', fetchReleases);
    
    searchInput.addEventListener('input', applyFilters);
    filterType.addEventListener('change', applyFilters);
    
    // Modal Close Triggers
    btnCloseModal.addEventListener('click', hideTweetModal);
    btnCancelTweet.addEventListener('click', hideTweetModal);
    
    // Modal Overlay Click
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) hideTweetModal();
    });
    
    // Character Counter & Limit Check
    tweetContent.addEventListener('input', updateCharCounter);
    
    // Publish Action
    btnPublishTweet.addEventListener('click', publishTweet);

    // Fetch Release Notes from backend API
    async function fetchReleases() {
        showLoading(true);
        try {
            const response = await fetch('/api/releases');
            if (!response.ok) {
                throw new Error(`Server returned status: ${response.status}`);
            }
            const data = await response.json();
            if (data.success) {
                allReleases = data.releases;
                
                // Update stats
                statTotalNotes.textContent = allReleases.length;
                const now = new Date();
                statLastChecked.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                
                applyFilters();
            } else {
                throw new Error(data.error || "Unknown backend error");
            }
        } catch (error) {
            console.error("Error fetching releases:", error);
            showError(error.message);
        } finally {
            showLoading(false);
        }
    }

    // Toggle Loading states
    function showLoading(isLoading) {
        if (isLoading) {
            spinner.classList.remove('hide');
            refreshText.innerHTML = 'Refreshing...';
            btnRefresh.disabled = true;
            loadingState.classList.remove('hide');
            feedContainer.classList.add('hide');
            errorState.classList.add('hide');
            emptyState.classList.add('hide');
        } else {
            spinner.classList.add('hide');
            refreshText.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Refresh Feed';
            btnRefresh.disabled = false;
            loadingState.classList.add('hide');
        }
    }

    // Show Error State
    function showError(message) {
        errorMsg.textContent = message || "Failed to load release notes. Please check your network connection and try again.";
        errorState.classList.remove('hide');
        feedContainer.classList.add('hide');
        emptyState.classList.add('hide');
    }

    // Parse HTML content from GCP feed into grouped blocks (Features, Changes, General)
    function parseReleaseContent(contentHtml) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = contentHtml;
        
        const blocks = [];
        let currentBlock = null;
        
        Array.from(tempDiv.children).forEach(child => {
            if (child.tagName === 'H3') {
                if (currentBlock) {
                    blocks.push(currentBlock);
                }
                
                const headerText = child.textContent.trim();
                let type = 'general';
                if (headerText.toLowerCase().includes('feature')) type = 'feature';
                else if (headerText.toLowerCase().includes('change') || headerText.toLowerCase().includes('deprecat')) type = 'change';
                
                currentBlock = {
                    type: type,
                    header: headerText,
                    elements: []
                };
            } else {
                if (!currentBlock) {
                    currentBlock = {
                        type: 'general',
                        header: 'Release Update',
                        elements: []
                    };
                }
                currentBlock.elements.push(child.outerHTML);
            }
        });
        
        if (currentBlock) {
            blocks.push(currentBlock);
        }
        
        return blocks;
    }

    // Filter and Render release notes
    function applyFilters() {
        const query = searchInput.value.toLowerCase().trim();
        const selectedType = filterType.value;
        
        filteredReleases = allReleases.filter(release => {
            const matchesSearch = release.title.toLowerCase().includes(query) || 
                                  release.content.toLowerCase().includes(query);
            
            // Check if it matches the selected type based on parsed contents
            let matchesType = true;
            if (selectedType !== 'all') {
                const parsedBlocks = parseReleaseContent(release.content);
                const hasMatchingBlock = parsedBlocks.some(block => block.type === selectedType);
                matchesType = hasMatchingBlock;
            }
            
            return matchesSearch && matchesType;
        });
        
        renderFeed();
    }

    // Render the Feed into the DOM
    function renderFeed() {
        feedContainer.innerHTML = '';
        
        if (filteredReleases.length === 0) {
            emptyState.classList.remove('hide');
            feedContainer.classList.add('hide');
            return;
        }
        
        emptyState.classList.add('hide');
        feedContainer.classList.remove('hide');
        
        filteredReleases.forEach((release, index) => {
            const card = document.createElement('article');
            card.className = 'release-card glass';
            
            const parsedBlocks = parseReleaseContent(release.content);
            
            // Determine card coloring and tags based on blocks
            const blockTypes = [...new Set(parsedBlocks.map(b => b.type))];
            if (blockTypes.includes('feature')) card.classList.add('has-feature');
            else if (blockTypes.includes('change')) card.classList.add('has-change');
            else card.classList.add('has-general');
            
            // Create release header
            const header = document.createElement('div');
            header.className = 'release-header';
            
            const meta = document.createElement('div');
            meta.className = 'release-meta';
            meta.innerHTML = `
                <span class="release-date-badge">
                    <i class="fa-regular fa-calendar-days"></i> ${release.title}
                </span>
            `;
            
            const badgesContainer = document.createElement('div');
            badgesContainer.className = 'release-badges-container';
            blockTypes.forEach(type => {
                const badge = document.createElement('span');
                badge.className = `type-badge badge-${type}`;
                badge.textContent = type;
                badgesContainer.appendChild(badge);
            });
            meta.appendChild(badgesContainer);
            header.appendChild(meta);
            
            card.appendChild(header);
            
            // Create body container
            const body = document.createElement('div');
            body.className = 'release-body';
            
            // Render the parsed blocks as interactive elements
            parsedBlocks.forEach((block) => {
                const blockDiv = document.createElement('div');
                blockDiv.className = `release-item-block type-${block.type}`;
                
                let blockHtml = `<h3>${block.header}</h3>`;
                blockHtml += block.elements.join('');
                blockHtml += `<button class="tweet-shortcut-btn" title="Draft tweet about this update"><i class="fa-brands fa-twitter"></i> Draft Tweet</button>`;
                
                blockDiv.innerHTML = blockHtml;
                
                // Add click listener to select a block
                blockDiv.addEventListener('click', (e) => {
                    // Prevent button trigger twice
                    if (e.target.closest('.tweet-shortcut-btn')) return;
                    
                    // Toggle selection
                    const wasSelected = blockDiv.classList.contains('selected');
                    document.querySelectorAll('.release-item-block').forEach(el => el.classList.remove('selected'));
                    
                    if (!wasSelected) {
                        blockDiv.classList.add('selected');
                    }
                });
                
                // Add listener directly to the Tweet button inside the block
                const blockTweetBtn = blockDiv.querySelector('.tweet-shortcut-btn');
                blockTweetBtn.addEventListener('click', () => {
                    draftTweetFromBlock(block, release);
                });
                
                body.appendChild(blockDiv);
            });
            
            card.appendChild(body);
            
            // Create Footer with main sharing options
            const footer = document.createElement('div');
            footer.className = 'release-footer';
            
            const btnLink = document.createElement('a');
            btnLink.href = release.link;
            btnLink.target = '_blank';
            btnLink.className = 'btn btn-secondary';
            btnLink.innerHTML = '<i class="fa-solid fa-up-right-from-square"></i> Open Docs';
            
            const btnTweet = document.createElement('button');
            btnTweet.className = 'btn btn-twitter';
            btnTweet.innerHTML = '<i class="fa-brands fa-twitter"></i> Share Update';
            btnTweet.addEventListener('click', () => {
                // Check if any block is selected within this card, if so, tweet that block, otherwise draft full card
                const selectedBlockDiv = body.querySelector('.release-item-block.selected');
                if (selectedBlockDiv) {
                    const blockIndex = Array.from(body.children).indexOf(selectedBlockDiv);
                    draftTweetFromBlock(parsedBlocks[blockIndex], release);
                } else {
                    draftTweetFromFullCard(release, parsedBlocks);
                }
            });
            
            footer.appendChild(btnLink);
            footer.appendChild(btnTweet);
            card.appendChild(footer);
            
            feedContainer.appendChild(card);
        });
    }

    // Helper to strip HTML tags
    function stripHtml(htmlStr) {
        const tmp = document.createElement("div");
        tmp.innerHTML = htmlStr;
        return tmp.textContent || tmp.innerText || "";
    }

    // Format tweet content to keep it within limit
    function prepareTweetText(title, highlightType, textContent, link) {
        let prefix = `BigQuery Release (${title})`;
        if (highlightType) {
            prefix += ` - ${highlightType.toUpperCase()}`;
        }
        
        let cleanedContent = stripHtml(textContent).replace(/\s+/g, ' ').trim();
        
        // Let's shorten lists or extra descriptions if too long
        const maxTextLen = 280 - prefix.length - link.length - 12; // 12 for spaces and formatting
        if (cleanedContent.length > maxTextLen) {
            cleanedContent = cleanedContent.substring(0, maxTextLen - 3) + "...";
        }
        
        return `${prefix}:\n"${cleanedContent}"\n\nRead more: ${link} #BigQuery #GCP`;
    }

    // Draft Tweet from a specific block
    function draftTweetFromBlock(block, release) {
        const combinedText = block.elements.join(' ');
        const tweetText = prepareTweetText(release.title, block.header, combinedText, release.link);
        
        showTweetModal(tweetText, release.title, stripHtml(combinedText));
    }

    // Draft Tweet from the full card
    function draftTweetFromFullCard(release, parsedBlocks) {
        // Concatenate all elements from all blocks
        let combinedText = '';
        parsedBlocks.forEach(b => {
            combinedText += `${b.header}: ${b.elements.join(' ')} `;
        });
        
        const tweetText = prepareTweetText(release.title, '', combinedText, release.link);
        showTweetModal(tweetText, release.title, stripHtml(combinedText));
    }

    // Show Modal
    function showTweetModal(content, sourceTitle, sourceSnippet) {
        tweetContent.value = content;
        modalSourceTitle.textContent = `BigQuery Update (${sourceTitle})`;
        modalSourceSnippet.textContent = sourceSnippet;
        
        updateCharCounter();
        
        tweetModal.classList.remove('hide');
        tweetModal.setAttribute('aria-hidden', 'false');
    }

    // Hide Modal
    function hideTweetModal() {
        tweetModal.classList.add('hide');
        tweetModal.setAttribute('aria-hidden', 'true');
    }

    // Update Modal Character Counter
    function updateCharCounter() {
        const length = tweetContent.value.length;
        charCounter.textContent = `${length} / 280`;
        
        const indicatorContainer = document.querySelector('.textarea-indicators');
        if (length > 280) {
            indicatorContainer.classList.add('limit-reached');
            btnPublishTweet.disabled = true;
        } else {
            indicatorContainer.classList.remove('limit-reached');
            btnPublishTweet.disabled = false;
        }
    }

    // Open Twitter intent window
    function publishTweet() {
        const text = tweetContent.value;
        if (text.length > 280) return;
        
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(twitterUrl, '_blank');
        hideTweetModal();
    }
});
