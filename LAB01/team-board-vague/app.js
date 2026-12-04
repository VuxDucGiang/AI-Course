const form = document.getElementById('task-form');
const input = document.getElementById('task-input');

const lists = {
  todo: document.getElementById('todo-list'),
  doing: document.getElementById('doing-list'),
  done: document.getElementById('done-list'),
};

let tasks = [
  { id: 1, title: 'Set up project repo', status: 'todo' },
  { id: 2, title: 'Design task board', status: 'doing' },
];

function render() {
  Object.values(lists).forEach((el) => (el.innerHTML = ''));

  tasks.forEach((task) => {
    const card = document.createElement('div');
    card.className = 'task-card';

    const title = document.createElement('span');
    title.textContent = task.title;
    card.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    ['todo', 'doing', 'done'].forEach((status) => {
      if (status !== task.status) {
        const btn = document.createElement('button');
        btn.textContent = `Move to ${status}`;
        btn.addEventListener('click', () => {
          task.status = status;
          render();
        });
        actions.appendChild(btn);
      }
    });

    card.appendChild(actions);
    lists[task.status].appendChild(card);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  tasks.push({ id: Date.now(), title, status: 'todo' });
  input.value = '';
  render();
});

render();
