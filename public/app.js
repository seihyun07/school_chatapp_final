const socket = io('http://localhost:3500')

const msgInput = document.querySelector('#message')
const nameInput = document.querySelector('#name')
const chatRoom = document.querySelector('#room')
const activity = document.querySelector('.activity')
const usersList = document.querySelector('.user-list')
const roomList = document.querySelector('.room-list')
const chatDisplay = document.querySelector('.chat-display')

// 사용자별 색상 저장
const userColors = {}

// 랜덤 색상 생성
function getRandomColor() {
    const r = Math.floor(Math.random() * 200 + 30)
    const g = Math.floor(Math.random() * 200 + 30)
    const b = Math.floor(Math.random() * 200 + 30)
    return `rgb(${r}, ${g}, ${b})`
}

// 메시지 전송
function sendMessage(e) {
    e.preventDefault()
    if (nameInput.value && msgInput.value && chatRoom.value) {
        socket.emit('message', {
            name: nameInput.value,
            text: msgInput.value
        })
        msgInput.value = ""
    }
    msgInput.focus()
}

// 방 입장
function enterRoom(e) {
    e.preventDefault()
    if (nameInput.value && chatRoom.value) {
        socket.emit('enterRoom', {
            name: nameInput.value,
            room: chatRoom.value
        })
    }
}

document.querySelector('.form-msg').addEventListener('submit', sendMessage)
document.querySelector('.form-join').addEventListener('submit', enterRoom)

// 입력 중 알림
msgInput.addEventListener('keypress', () => {
    socket.emit('activity', nameInput.value)
})

let activityTimer

// 메시지 수신
socket.on("message", (data) => {
    activity.textContent = ""
    const { name, text, time } = data

    // 사용자 색상 지정
    if (!userColors[name]) userColors[name] = getRandomColor()
    const userColor = userColors[name]

    const li = document.createElement('li')
    li.className = 'post'
    if (name === nameInput.value) li.className = 'post post--left'
    if (name !== nameInput.value && name !== 'Admin') li.className = 'post post--right'

    if (name !== 'Admin') {
        li.innerHTML = `
        <div class="post__header" style="background-color:${userColor}">
            <span class="post__header--name">${name}</span>
            <span class="post__header--time">${time}</span>
        </div>
        <div class="post__text">${text}</div>`
    } else {
        li.innerHTML = `<div class="post__text">${text}</div>`
    }

    chatDisplay.appendChild(li)
    chatDisplay.scrollTop = chatDisplay.scrollHeight
})

// 입력 중 표시
socket.on("activity", (name) => {
    if (!userColors[name]) userColors[name] = getRandomColor()
    activity.style.color = userColors[name] // 사용자 색상 적용
    activity.textContent = `${name} is typing...`

    clearTimeout(activityTimer)
    activityTimer = setTimeout(() => {
        activity.textContent = ""
    }, 3000)
})

// 사용자/방 목록
socket.on('userlist', ({ users }) => showUsers(users))
socket.on('roomlist', ({ rooms }) => showRooms(rooms))

function showUsers(users){
    usersList.textContent = ''
    if (users) {
        usersList.innerHTML = `<em>Users in ${chatRoom.value}:</em>`
        users.forEach((user, i) => {
            usersList.textContent += ` ${user.name}`
            if (users.length > 1 && i !== users.length - 1){
                usersList.textContent += ","
            }
        })
    }
}

function showRooms(rooms) {
    roomList.textContent = ''
    if (rooms) {
        roomList.innerHTML = '<em>Active Rooms:</em>'
        rooms.forEach((room, i) => {
            roomList.textContent += ` ${room}`
            if (rooms.length > 1 && i !== rooms.length - 1) {
                roomList.textContent += ","
            }
        })
    }
}
