/* App Review questionnaire – Phase 4: conditional (follow-up) questions.
   A follow-up question has data-show-when="<radio name>=<value>" and starts hidden.
   It shows, right below its trigger, when that answer is picked, and hides again when the answer changes.
   Hiding does not clear what was typed or picked in the follow-up (team decision). */
(function () {
  document.querySelectorAll('[data-show-when]').forEach(function (question) {
    var rule = question.getAttribute('data-show-when').split('=');
    var name = rule[0];
    var value = rule[1];
    var radios = document.querySelectorAll('input[type="radio"][name="' + name + '"]');

    function update() {
      var picked = document.querySelector('input[type="radio"][name="' + name + '"]:checked');
      question.hidden = !(picked && picked.value === value);
    }

    radios.forEach(function (radio) { radio.addEventListener('change', update); });
    update();
  });
})();

/* App Review questionnaire – Phase 5: a comment (add, edit, delete) on every question that has an "Add Comment" button,
   as in the Axure design. Free-text questions have no button, so they get no comment (team decision).
   Comments live in memory only: they are gone when the page reloads.
   - Add Comment opens an empty editor. Save Comment hides Add Comment and shows the comment in a read-only box,
     with Discard Comment (left) and Edit Comment (right) on one line under it (team design canvas).
   - Edit Comment reopens the editor with the saved text. Cancel Changes goes back to how it was before.
   - Discard Comment, in either view, deletes the comment straight away (no confirmation in the Axure design).
   - Saving an empty comment counts as deleting it. */
(function () {
  var template = document.getElementById('comment-template');
  if (!template) return;

  document.querySelectorAll('.questionnaire .question').forEach(function (question) {
    var add = question.querySelector('.add-comment');
    if (!add) return;
    var body = template.content.cloneNode(true).querySelector('.comment-body');
    question.appendChild(body);

    var tools = body.querySelector('.comment-view-actions');
    var editBtn = tools.querySelector('.comment-edit');
    var editor = body.querySelector('.comment-editor');
    var input = body.querySelector('.comment-input');
    var saved = body.querySelector('.comment-saved');
    var text = '';

    function show(mode) { // 'none', 'edit' or 'saved'
      add.hidden = mode !== 'none';
      tools.hidden = mode !== 'saved';
      editor.hidden = mode !== 'edit';
      saved.hidden = mode !== 'saved';
    }
    function openEditor() { input.value = text; show('edit'); input.focus(); }
    function remove() { text = ''; saved.textContent = ''; show('none'); add.focus(); }

    add.addEventListener('click', openEditor);
    editBtn.addEventListener('click', openEditor);
    tools.querySelector('.comment-delete').addEventListener('click', remove);
    body.querySelector('.comment-discard').addEventListener('click', remove);
    body.querySelector('.comment-cancel').addEventListener('click', function () {
      if (text) { show('saved'); editBtn.focus(); } else { show('none'); add.focus(); }
    });
    body.querySelector('.comment-save').addEventListener('click', function () {
      var value = input.value.trim();
      if (!value) { remove(); return; }
      text = value;
      saved.textContent = value;
      show('saved');
      editBtn.focus();
    });
  });
})();
