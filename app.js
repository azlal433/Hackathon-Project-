  var users = [];
        var posts = [];
        var currentUser = null;
        var isDarkMode = false;

        try {
            users = JSON.parse(localStorage.getItem('users')) || [];
            posts = JSON.parse(localStorage.getItem('posts')) || [];
            currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            isDarkcccccccccMode = localStorage.getItem('darkMode') === 'true';
        } catch (e) {
            users = []; posts = []; currentUser = null;
        }

        for(var i=0; i<posts.length; i++) {
            if(!Array.isArray(posts[i].likes)) posts[i].likes = [];
            if(!Array.isArray(posts[i].comments)) posts[i].comments = [];
        }

        window.onload = function() {
            if(isDarkMode) {
                document.body.classList.add('dark-mode');
                document.getElementById('theme-icon').classList.replace('fa-moon', 'fa-sun');
            }
            if(currentUser) showApp(); else showAuth();
        };
        
        function showAuth() {
            document.getElementById('app-view').classList.add('hidden');
            document.getElementById('auth-view').classList.remove('hidden');
            document.getElementById('login-box').classList.remove('hidden');
            document.getElementById('signup-box').classList.add('hidden');
        }
        function showSignup() {
            document.getElementById('login-box').classList.add('hidden');
            document.getElementById('signup-box').classList.remove('hidden');
        }
        function showLogin() {
            document.getElementById('signup-box').classList.add('hidden');
            document.getElementById('login-box').classList.remove('hidden');
        }

        function signup() {
            var name = document.getElementById('signup-name').value;
            var email = document.getElementById('signup-email').value;
            var pass = document.getElementById('signup-pass').value;
            if(!name || !email || !pass) { alert("Fill all fields"); return; }
            if(users.find(function(u){ return u.email === email })) { alert("Email taken"); return; }
            
            users.push({ name: name, email: email, password: pass });
            localStorage.setItem('users', JSON.stringify(users));
            alert("Account created!");
            showLogin();
        }
        function login() {
            var email = document.getElementById('login-email').value;
            var pass = document.getElementById('login-pass').value;
            var user = users.find(function(u){ return u.email === email && u.password === pass });

            if(user) {
                currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                showApp();
            } else {
                alert("Invalid credentials");
            }
        }

        function logout() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            document.querySelectorAll('input').forEach(function(i){ i.value = '' });
            showAuth();
        }

        function showApp() {
            document.getElementById('auth-view').classList.add('hidden');
            document.getElementById('app-view').classList.remove('hidden');
            document.getElementById('sidebar-name').innerText = currentUser.name;
            document.getElementById('header-avatar').innerText = currentUser.name.charAt(0).toUpperCase();
            renderFeed();
        }
        function createPost() {
            var text = document.getElementById('post-text').value;
            var img = document.getElementById('post-img').value;
            if(!text && !img) { alert("Empty post?"); return; }

            posts.unshift({
                id: Date.now(),
                content: text,
                image: img,
                author: currentUser.name,
                authorEmail: currentUser.email,
                time: new Date().toISOString(),
                likes: [],
                comments: []
            });
            saveData();
            renderFeed();
            document.getElementById('post-text').value = '';
            document.getElementById('post-img').value = '';
        }

        function deletePost(id) {
            if(confirm("Delete post?")) {
                posts = posts.filter(function(p){ return p.id !== id });
                saveData();
                renderFeed();
            }
        }

        function toggleLike(id) {
            var post = posts.find(function(p){ return p.id === id });
            var index = post.likes.indexOf(currentUser.email);
            if(index === -1) post.likes.push(currentUser.email);
            else post.likes.splice(index, 1);
            saveData();
            renderFeed();
        }

        function addComment(postId) {
            var input = document.getElementById('comment-input-' + postId);
            var text = input.value;
            if(!text) return;

            var post = posts.find(function(p){ return p.id === postId });
            if(!post.comments) post.comments = [];

            post.comments.push({
                author: currentUser.name,
                text: text,
                time: new Date().toISOString()
            });
            
            saveData();
            renderFeed();
        }

        var editId = null;
        function openEdit(id) {
            editId = id;
            var post = posts.find(function(p){ return p.id === id });
            document.getElementById('edit-text').value = post.content;
            document.getElementById('edit-img').value = post.image;
            document.getElementById('edit-modal').classList.remove('hidden');
        }
        function closeModal() { document.getElementById('edit-modal').classList.add('hidden'); }
        function saveEdit() {
            var post = posts.find(function(p){ return p.id === editId });
            post.content = document.getElementById('edit-text').value;
            post.image = document.getElementById('edit-img').value;
            saveData(); renderFeed(); closeModal();
        }
        function renderFeed() {
            var container = document.getElementById('feed');
            container.innerHTML = "";
            
            var search = document.getElementById('feed-search').value.toLowerCase();
            var sort = document.getElementById('sort-select').value;

            var filtered = posts.filter(function(p) {
                if(!p.content) return false; 
                return p.content.toLowerCase().includes(search) || p.author.toLowerCase().includes(search);
            });

            if(sort === 'latest') filtered.sort(function(a,b){ return new Date(b.time) - new Date(a.time) });
            if(sort === 'oldest') filtered.sort(function(a,b){ return new Date(a.time) - new Date(b.time) });
            if(sort === 'liked') filtered.sort(function(a,b){ return b.likes.length - a.likes.length });

            filtered.forEach(function(p) {
                var isMine = p.authorEmail === currentUser.email;
                var isLiked = p.likes.includes(currentUser.email);
                var date = new Date(p.time).toLocaleString();
                var initial = p.author.charAt(0).toUpperCase();

                if(!p.comments) p.comments = [];

                var editBtns = isMine ? `
                    <div>
                        <button onclick="openEdit(${p.id})" style="background:none; padding:5px;"><i class="fas fa-pen"></i></button>
                        <button onclick="deletePost(${p.id})" style="background:none; padding:5px; color:red;"><i class="fas fa-trash"></i></button>
                    </div>` : '';

                var likeClass = isLiked ? 'liked' : '';
                var likeIcon = isLiked ? 'fas fa-thumbs-up' : 'far fa-thumbs-up';

                var commentsHtml = "";
                p.comments.forEach(function(c) {
                   commentsHtml += `
                        <div class="single-comment">
                            <div class="comment-avatar">${c.author.charAt(0)}</div>
                            <div class="comment-bubble">
                                <span class="comment-author">${c.author}</span>
                                <span class="comment-text">${c.text}</span>
                            </div>
                        </div>
                   `;
                });

                var html = `
                    <div class="post-card">
                        <div class="post-header">
                            <div style="display:flex; gap:10px;">
                                <div class="avatar-circle" style="background:#999; color:white;">${initial}</div>
                                <div class="post-author">
                                    <h4>${p.author}</h4>
                                    <span>${date} <i class="fas fa-globe-americas"></i></span>
                                </div>
                            </div>
                            ${editBtns}
                        </div>
                        <div class="post-content">${p.content}</div>
                        ${p.image ? `<img src="${p.image}" class="post-img">` : ''}
                        
                        <div class="post-stats">
                            <span><i class="fas fa-thumbs-up" style="color:var(--primary)"></i> ${p.likes.length}</span>
                            <span>${p.comments.length} Comments</span>
                        </div>

                        <div class="post-actions">
                            <button class="btn-action ${likeClass}" onclick="toggleLike(${p.id})"><i class="${likeIcon}"></i> Like</button>
                            <button class="btn-action"><i class="far fa-comment-alt"></i> Comment</button>
                            <button class="btn-action"><i class="fas fa-share"></i> Share</button>
                        </div>

                        <div class="comment-section">
                            <div class="comment-list">${commentsHtml}</div>
                            <div class="comment-input-area">
                                <div class="comment-avatar" style="background:var(--primary); color:white;">${currentUser.name.charAt(0)}</div>
                                <input type="text" id="comment-input-${p.id}" class="comment-box" placeholder="Write a comment...">
                                <button class="comment-send" onclick="addComment(${p.id})"><i class="fas fa-paper-plane"></i></button>
                            </div>
                        </div>
                    </div>
                `;
                container.innerHTML += html;
            });
        }

        function saveData() { localStorage.setItem('posts', JSON.stringify(posts)); }
        function toggleTheme() {
            document.body.classList.toggle('dark-mode');
            var isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('darkMode', isDark);
            document.getElementById('theme-icon').className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }