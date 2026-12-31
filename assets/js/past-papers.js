'use strict';
(() => {
  const fields = document.querySelector('.query-fields');
  const course = fields.querySelector('#course-name');
  const code = fields.querySelector('#course-code');
  const clean = input => input.value.replace(/["“”]/g, '').trim();
  const rows = Array.from(document.querySelectorAll('.queries dd'), row => {
    const line = row.querySelector('code');
    const template = line.textContent;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = '复制';
    copy.setAttribute('aria-label', '复制搜索式，' + row.previousElementSibling.textContent);
    const feedback = document.createElement('span');
    feedback.className = 'note';
    feedback.setAttribute('role', 'status');
    let timer;
    copy.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(line.textContent);
        feedback.textContent = '已复制';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(line);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        feedback.textContent = '已选中，请手动复制';
      }
      timer = setTimeout(() => { feedback.textContent = ''; }, 2400);
    });
    row.append(copy, feedback);
    return { line, template, feedback };
  });
  function update() {
    const name = clean(course) || clean(code) || '课程名称';
    const id = clean(code) || clean(course) || '课程代码';
    for (const {line, template, feedback} of rows) {
      line.textContent = template.replace(/课程名称|课程代码/g, key => key === '课程名称' ? name : id);
      feedback.textContent = '';
    }
  }
  fields.hidden = false;
  fields.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();
