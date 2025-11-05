var firebaseConfig = {
    apiKey: "AIzaSyDv5ITD7bLYRqSTHBPgKaoq3NRGAt5s0lg",
    authDomain: "todo-app-fmp-a52a8.firebaseapp.com",
    databaseURL: "https://todo-app-fmp-a52a8-default-rtdb.firebaseio.com",
    projectId: "todo-app-fmp-a52a8",
    storageBucket: "todo-app-fmp-a52a8.firebasestorage.app",
    messagingSenderId: "976389487597",
    appId: "1:976389487597:web:c230846db007135e5045e4",
    measurementId: "G-H8NNVJ5N8P"
};
var app = firebase.initializeApp(firebaseConfig);
var db = firebase.database();
var todoRef = db.ref('todos');
var list = document.getElementById('list');
function createLiElement(key, taskText, isCompleted) {
    var liElement = document.createElement('li');
    liElement.classList.add('task-item');
    liElement.setAttribute('data-key', key);
    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('task-checkbox');
    checkbox.checked = isCompleted;
    checkbox.onclick = function () {
        toggleTaskStatus(this, key);
    };
    liElement.appendChild(checkbox);
    var taskTextSpan = document.createElement('span');
    taskTextSpan.classList.add('task-text');
    taskTextSpan.textContent = taskText;
    liElement.appendChild(taskTextSpan);
    if (isCompleted) {
        taskTextSpan.style.textDecoration = 'line-through';
        taskTextSpan.style.color = 'gray';
    }
    var delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.classList.add('action-btn', 'delete-single-btn');
    delBtn.setAttribute('onclick', 'deleteSingleTodo(this)');
    liElement.appendChild(delBtn);
    var editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.classList.add('action-btn', 'edit-btn');
    editBtn.setAttribute('onclick', 'editTodo(this)');
    if (isCompleted) {
        editBtn.disabled = true;
        editBtn.style.opacity = '0.5';
    }
    liElement.appendChild(editBtn);
    return liElement;
}
todoRef.on('child_added', function(snapshot) {
    var key = snapshot.key;
    var data = snapshot.val();
    if (!document.querySelector(`[data-key="${key}"]`)) {
        var liElement = createLiElement(key, data.text, data.completed);
        list.appendChild(liElement);
    }
});
todoRef.on('child_removed', function(snapshot) {
    var key = snapshot.key;
    var liToRemove = document.querySelector(`[data-key="${key}"]`);
    if (liToRemove) {
        liToRemove.remove();
    }
});
todoRef.on('child_changed', function(snapshot) {
    var key = snapshot.key;
    var data = snapshot.val();
    var liToUpdate = document.querySelector(`[data-key="${key}"]`);
    if (liToUpdate) {
        var textSpan = liToUpdate.querySelector('.task-text');
        var checkbox = liToUpdate.querySelector('.task-checkbox');
        var editBtn = liToUpdate.querySelector('.edit-btn');
        textSpan.textContent = data.text;
        checkbox.checked = data.completed;
        if (data.completed) {
            textSpan.style.textDecoration = 'line-through';
            textSpan.style.color = 'gray';
            editBtn.disabled = true;
            editBtn.style.opacity = '0.5';
        } else {
            textSpan.style.textDecoration = 'none';
            textSpan.style.color = 'black';
            editBtn.disabled = false;
            editBtn.style.opacity = '1';
        }
    }
});
function addTodo() {
    var input = document.getElementById('todoInput');
    var taskText = input.value.trim();
    if (taskText === "") {
        Swal.fire({
            icon: 'warning',
            title: 'Cannot Add Empty Task',
            text: 'Please enter a task.',
            timer: 2000,
            showConfirmButton: false,
            background: '#F3E5F5',
            confirmButtonColor: '#800080'
        });
        return;
    }
    todoRef.push({
        text: taskText,
        completed: false
    }).then(() => {
        input.value = "";
        Swal.fire({
            icon: 'success',
            title: 'Task Added!',
            text: 'Task added successfully.',
            showConfirmButton: false,
            timer: 1500,
            background: '#F3E5F5',
            confirmButtonColor: '#800080'
        });
    }).catch(error => {
        console.error("Error adding task:", error);
        Swal.fire({
            icon: 'error',
            title: 'Oops!',
            text: 'Could not save task – try again.',
            background: '#F3E5F5',
            confirmButtonColor: '#800080'
        });
    });
}
function editTodo(e) {
    var liElement = e.parentNode;
    var key = liElement.getAttribute('data-key');
    var currentTextElement = liElement.querySelector('.task-text');
    var currentText = currentTextElement ? currentTextElement.textContent : "";
    if (liElement.querySelector('.task-checkbox').checked) {
        Swal.fire({
            icon: 'info',
            title: 'Task Completed',
            text: 'Cannot edit a completed task.',
            timer: 2000,
            showConfirmButton: false,
            background: '#F3E5F5',
            confirmButtonColor: '#800080'
        });
        return;
    }
    Swal.fire({
        title: "Edit Task",
        input: "text",
        inputValue: currentText,
        inputPlaceholder: "Enter updated value",
        showCancelButton: true,
        confirmButtonText: "Update",
        cancelButtonText: "Cancel",
        background: '#F3E5F5',
        confirmButtonColor: '#800080',
        inputValidator: (value) => {
            if (!value || value.trim() === "") {
                return 'You need to write something to update the task!';
            }
        },
    }).then((result) => {
        if (result.isConfirmed) {
            var newText = result.value.trim();
            if (key) {
                todoRef.child(key).update({
                    text: newText
                })
                .then(() => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Task Updated!',
                        text: 'Task updated successfully.',
                        showConfirmButton: false,
                        timer: 1500,
                        background: '#F3E5F5',
                        confirmButtonColor: '#800080'
                    });
                })
                .catch(error => {
                    console.error("Error updating task:", error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Oops!',
                        text: 'Could not update task – try again.',
                        background: '#F3E5F5',
                        confirmButtonColor: '#800080'
                    });
                });
            }
        }
    });
}
function deleteSingleTodo(e) {
    var liElement = e.parentNode;
    var key = liElement.getAttribute('data-key');
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#800080',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        background: '#F3E5F5'
    }).then((result) => {
        if (result.isConfirmed) {
            if (key) {
                todoRef.child(key).remove()
                .then(() => {
                    Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: 'Your task has been deleted.',
                        showConfirmButton: false,
                        timer: 1500,
                        background: '#F3E5F5',
                        confirmButtonColor: '#800080'
                    });
                })
                .catch(error => {
                    console.error("Error deleting task:", error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Oops!',
                        text: 'Could not delete task – try again.',
                        background: '#F3E5F5',
                        confirmButtonColor: '#800080'
                    });
                });
            } else {
                liElement.remove();
            }
        }
    });
}
function toggleTaskStatus(checkbox, key) {
    var isCompleted = checkbox.checked;
    var liElement = checkbox.parentNode;
    var liKey = key || liElement.getAttribute('data-key');
    if (liKey) {
        todoRef.child(liKey).update({
            completed: isCompleted
        })
        .then(() => {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'info',
                title: `Task marked as ${isCompleted ? 'Completed' : 'Pending'}.`,
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
                background: '#F3E5F5',
                confirmButtonColor: '#800080'
            });
        })
        .catch(error => {
            console.error("Error toggling status:", error);
            Swal.fire({
                icon: 'error',
                title: 'Oops!',
                text: 'Could not update status – try again.',
                background: '#F3E5F5',
                confirmButtonColor: '#800080'
            });
        });
    } else {
        var text = liElement.querySelector('.task-text');
        var editBtn = liElement.querySelector('.edit-btn');
        if (isCompleted) {
            text.style.textDecoration = 'line-through';
            text.style.color = 'gray';
            editBtn.disabled = true;
            editBtn.style.opacity = '0.5';
        } else {
            text.style.textDecoration = 'none';
            text.style.color = 'black';
            editBtn.disabled = false;
            editBtn.style.opacity = '1';
        }
    }
}
function deleteAllTodos() {
    if (list.children.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'Nothing to Delete',
            text: 'No tasks to delete.',
            timer: 2000,
            showConfirmButton: false,
            background: '#F3E5F5',
            confirmButtonColor: '#800080'
        });
        return;
    }
    Swal.fire({
        title: 'Delete All Tasks?',
        text: "Are you sure you want to delete all tasks permanently?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#800080',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete all!'
    }).then((result) => {
        if (result.isConfirmed) {
            todoRef.remove()
            .then(() => {
                list.innerHTML = "";
                Swal.fire({
                    icon: 'success',
                    title: 'All Tasks Deleted!',
                    text: 'All tasks deleted successfully.',
                    showConfirmButton: false,
                    timer: 1500,
                    background: '#F3E5F5',
                    confirmButtonColor: '#800080'
                });
            })
            .catch(error => {
                console.error("Error deleting all tasks:", error);
                Swal.fire({
                    icon: 'error',
                    title: 'Oops!',
                    text: 'Could not delete all tasks – try again.',
                    background: '#F3E5F5',
                    confirmButtonColor: '#800080'
                });
            });
        }
    });
}