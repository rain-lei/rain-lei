import { categoryCovers, coverPresets, isCoverPreset, isCustomCover, type Category } from '../lib/covers';
import { titlePhrases } from '../lib/posts';

const editor = document.querySelector<HTMLElement>('#post-template')!;
const article = editor.querySelector<HTMLSelectElement>('#coverPost')!;
const category = editor.querySelector<HTMLSelectElement>('#coverCategory')!;
const presets = editor.querySelector<HTMLFieldSetElement>('#coverPresets')!;
const custom = editor.querySelector<HTMLElement>('#customCover')!;
const path = editor.querySelector<HTMLInputElement>('#coverPath')!;
const preview = editor.querySelector<HTMLElement>('#coverExample')!;
const newCover = editor.querySelector<HTMLElement>('#newCoverPreview')!;
const previewImage = editor.querySelector<HTMLButtonElement>('#previewImage')!;
const hint = editor.querySelector<HTMLElement>('#coverHelp')!;
const code = editor.querySelector<HTMLElement>('#postTemplateCode')!;
const title = editor.querySelector<HTMLElement>('#snippetTitle')!;
const help = editor.querySelector<HTMLElement>('#snippetHelp')!;
const copy = editor.querySelector<HTMLButtonElement>('#copyPostTemplate')!;
const edit = editor.querySelector<HTMLAnchorElement>('#editPostLink')!;
const template = code.textContent || '';
const modes = [...editor.querySelectorAll<HTMLInputElement>('[name="coverMode"]')];
const pictures = [...editor.querySelectorAll<HTMLInputElement>('[name="coverPreset"]')];
let resetTimer = 0;

function select(options: HTMLInputElement[], value: string) {
  const option = options.find(input => input.value === value);
  if (option) option.checked = true;
}

const copyLabel = () => article.value ? '复制封面设置' : '复制模板';

// Load a user-entered URL only on request, never as each character is typed.
previewImage.addEventListener('click', () => {
  const src = path.value.trim();
  if (!isCustomCover(src)) return;
  const host = article.value ? preview : newCover;
  host.querySelector('.post-cover')?.remove();
  const cover = document.createElement('span');
  cover.className = 'post-cover';
  const image = new Image();
  image.alt = '自定义封面预览';
  image.referrerPolicy = 'no-referrer';
  image.addEventListener('error', () => {
    if (!cover.isConnected) return;
    cover.remove();
    hint.textContent = '图片暂时无法显示。请核对地址，或先上传图片。';
  });
  cover.append(image);
  host.append(cover);
  hint.textContent = '封面按 4:3 居中裁切。';
  image.src = src;
});

function render() {
  const mode = modes.find(input => input.checked)!.value;
  const preset = categoryCovers[category.value as Category];
  if (mode === 'auto') select(pictures, preset);
  presets.hidden = mode !== 'fixed' && mode !== 'auto';
  custom.hidden = mode !== 'custom';
  const customPath = path.value.trim();
  const valid = mode !== 'custom' || isCustomCover(customPath);
  const picture = pictures.find(input => input.checked)!;
  const existing = Boolean(article.value);
  let value = 'auto';
  if (mode === 'custom') {
    // JSON quoting also escapes YAML punctuation, including #, quotes and colons.
    value = JSON.stringify(customPath);
    hint.textContent = valid
      ? '建议用 4:3 的图片。请确认图片已上传，且地址能直接打开。'
      : '请输入 /uploads/ 或 /images/ 下的图片路径，或完整的 HTTPS 图片地址。';
  } else if (mode === 'none') {
    value = 'false';
    hint.textContent = '首页和文章列表将只显示文字，正文图片不受影响。';
  } else if (mode === 'fixed') {
    value = picture.value;
    hint.textContent = '这篇文章固定使用选中的 Loopy，修改分类也不会换图。';
  } else {
    hint.textContent = `当前分类使用「${coverPresets[preset].name}」。直接点选图片可为这篇文章固定封面。`;
  }
  path.setAttribute('aria-invalid', String(!valid));
  hint.toggleAttribute('data-invalid', !valid);
  previewImage.disabled = !valid;
  newCover.replaceChildren();
  preview.querySelector('.post-cover')?.remove();
  if (existing && !presets.hidden) {
    const thumbnail = picture.parentElement!.querySelector('.post-cover')!;
    preview.append(thumbnail.cloneNode(true));
  }
  window.clearTimeout(resetTimer);
  copy.textContent = copyLabel();
  copy.disabled = !valid;
  title.textContent = existing ? '封面设置' : 'Markdown 模板';
  help.textContent = existing
    ? '在文章开头的两行 --- 之间添加这一行，已有 cover 时替换原行，提交后生效。'
    : '复制模板，填写文章信息和正文后提交。';
  edit.href = article.selectedOptions[0].dataset.url!;
  edit.textContent = existing ? '在 GitHub 编辑 ↗' : '在 GitHub 新建 ↗';
  const line = `cover: ${value}`;
  if (!valid) code.textContent = '填写有效的图片地址后即可复制。';
  else code.textContent = existing ? line : template
    .replace(/^category:.*$/m, `category: ${category.value}`)
    .replace(/^cover:.*$/m, () => line);
}

function loadArticle() {
  const data = article.selectedOptions[0].dataset;
  category.value = data.category || 'study';
  category.disabled = Boolean(article.value);
  preview.hidden = !article.value;
  preview.dataset.category = category.value;
  preview.querySelector('.post-category')!.textContent = category.selectedOptions[0].text;
  preview.querySelector('time')!.textContent = data.date || '';
  preview.querySelector('.post-title')!.replaceChildren(...titlePhrases(article.selectedOptions[0].text).map(phrase => {
    const span = document.createElement('span');
    span.textContent = phrase;
    return span;
  }));
  preview.querySelector('p')!.textContent = data.excerpt || '';
  const cover = data.cover || 'auto';
  const fixed = isCoverPreset(cover);
  const customImage = isCustomCover(cover);
  select(modes, fixed ? 'fixed' : customImage ? 'custom' : cover);
  select(pictures, fixed ? cover : categoryCovers[category.value as Category]);
  path.value = customImage ? cover : '';
  render();
}

article.addEventListener('change', loadArticle);
category.addEventListener('change', render);
path.addEventListener('input', render);
modes.forEach(input => input.addEventListener('change', render));
for (const input of pictures) {
  // Clicking the already selected category image should pin it too.
  input.addEventListener('click', () => {
    select(modes, 'fixed');
    render();
  });
}
copy.addEventListener('click', async () => {
  const selection = code.textContent || '';
  try {
    await navigator.clipboard.writeText(selection);
    if (code.textContent !== selection) return;
    copy.textContent = '已复制 ✓';
  } catch {
    window.getSelection()?.selectAllChildren(code);
    copy.textContent = '请手动复制';
  }
  window.clearTimeout(resetTimer);
  resetTimer = window.setTimeout(() => { copy.textContent = copyLabel(); }, 1700);
});
loadArticle();
