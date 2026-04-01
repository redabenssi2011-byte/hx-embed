let fieldCount = 0;

document.getElementById('inp-color').addEventListener('input', function() {
    document.getElementById('inp-color-hex').value = this.value.toUpperCase();
    updatePreview();
});

function syncColor() {
    document.getElementById('inp-color-hex').value = document.getElementById('inp-color').value.toUpperCase();
    updatePreview();
}

function syncColorHex() {
    const val = document.getElementById('inp-color-hex').value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        document.getElementById('inp-color').value = val;
    }
    updatePreview();
}

function addField() {
    const list = document.getElementById('fields-list');
    const id = fieldCount++;

    const item = document.createElement('div');
    item.className = 'field-item';
    item.id = 'field-' + id;

    item.innerHTML = `
        <input type="text" placeholder="اسم الـ Field..." id="fn-${id}" oninput="updatePreview()" />
        <input type="text" placeholder="قيمة الـ Field..." id="fv-${id}" oninput="updatePreview()" />
        <div class="field-item-row">
            <label>
                <input type="checkbox" id="fi-${id}" onchange="updatePreview()" />
                Inline
            </label>
            <button class="remove-field-btn" onclick="removeField(${id})">حذف</button>
        </div>
    `;

    list.appendChild(item);
    updatePreview();
}

function removeField(id) {
    const el = document.getElementById('field-' + id);
    if (el) el.remove();
    updatePreview();
}

function getFields() {
    const items = document.querySelectorAll('.field-item');
    const fields = [];

    items.forEach(item => {
        const id = item.id.replace('field-', '');
        const name   = document.getElementById('fn-' + id)?.value.trim() || '';
        const value  = document.getElementById('fv-' + id)?.value.trim() || '';
        const inline = document.getElementById('fi-' + id)?.checked || false;
        if (name || value) fields.push({ name, value, inline });
    });

    return fields;
}

function updatePreview() {
    const title      = document.getElementById('inp-title').value.trim();
    const url        = document.getElementById('inp-url').value.trim();
    const desc       = document.getElementById('inp-desc').value.trim();
    const color      = document.getElementById('inp-color').value;
    const authorName = document.getElementById('inp-author-name').value.trim();
    const authorIcon = document.getElementById('inp-author-icon').value.trim();
    const thumbnail  = document.getElementById('inp-thumbnail').value.trim();
    const image      = document.getElementById('inp-image').value.trim();
    const footerText = document.getElementById('inp-footer-text').value.trim();
    const timestamp  = document.getElementById('inp-timestamp').value;
    const fields     = getFields();

    document.getElementById('embed-preview').style.borderLeft = '4px solid ' + color;

    const authorEl = document.getElementById('prev-author');
    if (authorName) {
        authorEl.style.display = 'flex';
        const iconEl = document.getElementById('prev-author-icon');
        if (authorIcon) { iconEl.src = authorIcon; iconEl.style.display = 'block'; }
        else iconEl.style.display = 'none';
        document.getElementById('prev-author-name').textContent = authorName;
    } else {
        authorEl.style.display = 'none';
    }

    const titleEl = document.getElementById('prev-title');
    if (title) {
        titleEl.style.display = 'block';
        titleEl.innerHTML = url ? `<a href="${url}" target="_blank">${title}</a>` : title;
    } else {
        titleEl.style.display = 'none';
    }

    const descEl = document.getElementById('prev-desc');
    if (desc) { descEl.style.display = 'block'; descEl.textContent = desc; }
    else descEl.style.display = 'none';

    const fieldEl = document.getElementById('prev-fields');
    fieldEl.innerHTML = '';
    fields.forEach(f => {
        const d = document.createElement('div');
        d.className = 'embed-field' + (f.inline ? ' inline' : '');
        d.innerHTML = `<div class="embed-field-name">${f.name}</div><div class="embed-field-value">${f.value}</div>`;
        fieldsEl.appendChild(d);
    });

    const imageEl = document.getElementById('prev-image');
    if (image) { imageEl.src = image; imageEl.style.display = 'block'; }
    else imageEl.style.display = 'none';

    const thumbEl = document.getElementById('prev-thumbnail');
    if (thumbnail) { thumbEl.src = thumbnail; thumbEl.style.display = 'block'; }
    else thumbEl.style.display = 'none';

    const footerEl = document.getElementById('prev-footer');
    if (footerText || timestamp !== 'none') {
        footerEl.style.display = 'flex';
        document.getElementById('prev-footer-text').textContent = footerText;
        const tsEl = document.getElementById('prev-timestamp');
        if (timestamp === 'now') {
            tsEl.textContent = new Date().toLocaleDateString('ar-EG', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } else {
            tsEl.textContent = '';
        }
    } else {
        footerEl.style.display = 'none';
    }
    
    buildJSON(title, url, desc, color, authorName, authorIcon, thumbnail, image, footerText, timestamp, fields);
        }
        
        function buildJSON(title, url, desc, color, authorName, authorIcon, thumbnail, image, footerText, timestamp, fields) {
            const embed = {};

            embed.color = parseInt(color.replace('#', ''), 16);

            if (title) embed.title = title;
            if (url) embed.url = url;
            if (desc) embed.description = desc;

            if (authorName) {
                embed.author = { name: authorName};
                if (authorIcon) embed.author.icon_url = authorIcon;
            }

            if (thumbnail) embed.thumbnail = { url: thumbnail};
            if (image) embed.image = { url: image};
            if (fields.length > 0) embed.fields = fields;
            if (footerText) embed.footer = { text: footerText};
            if (timestamp === 'now') embed.timestamp = new Date().toISOString();

            document.getElementById('json-output').textContent = JSON.stringify({ embeds: [embed] }, null, 2);
        }
        function copyJSON(){
            const text = document.getElementById('json-output').textContent;
            if (!text || text === '{}') { showAlert('مفيش حاجة تتنسخ!'); return; }
            navigator.clipboard.writeText(text).then(() => showAlert('تم نسخ الJSON!'));
            }

function resetAll() {
    ['inp-title', 'inp-url', 'inp-desc', 'inp-author-name', 'inp-author-icon',
    'inp-thumbnail', 'inp-image', 'inp-footer-text'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('inp-color').value     = '#AA00FF';
    document.getElementById('inp-color-hex').value = '#AA00FF';
    document.getElementById('inp-timestamp').value = 'none';
    document.getElementById('fields-list').innerHTML = '';
    fieldCount = 0;
    updatePreview();
}

function showAlert(msg) {
    const el = document.getElementById('custom-alert');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2500);
}

updatePreview();
