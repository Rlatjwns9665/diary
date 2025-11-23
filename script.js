// 전역 변수
let currentMonth = 0; // 0 = 1월, 11 = 12월
let currentYear = 2026;
let selectedDate = null;
let schedules = JSON.parse(localStorage.getItem('diarySchedules')) || {};

// 요일 레이블
const dayLabels = ['일', '월', '화', '수', '목', '금', '토'];

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    renderCalendar();
    setupEventListeners();
    updateSelectedDateText();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });

    document.getElementById('addScheduleBtn').addEventListener('click', addSchedule);
    document.getElementById('scheduleInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addSchedule();
        }
    });
}

// 달력 렌더링
function renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const monthYearText = document.getElementById('currentMonthYear');
    
    // 월/년도 업데이트
    monthYearText.textContent = `${currentYear}년 ${currentMonth + 1}월`;
    
    // 달력 그리드 초기화
    calendarGrid.innerHTML = '';
    
    // 요일 레이블 추가
    dayLabels.forEach(day => {
        const dayLabel = document.createElement('div');
        dayLabel.className = 'day-label';
        dayLabel.textContent = day;
        calendarGrid.appendChild(dayLabel);
    });
    
    // 첫 번째 날짜와 마지막 날짜 계산
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    // 이전 달의 마지막 날들
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = prevMonthLastDay - i;
        calendarGrid.appendChild(day);
    }
    
    // 현재 달의 날들
    const today = new Date();
    for (let date = 1; date <= daysInMonth; date++) {
        const day = document.createElement('div');
        day.className = 'calendar-day';
        day.textContent = date;
        
        const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
        
        // 오늘 날짜 체크
        if (currentYear === today.getFullYear() && 
            currentMonth === today.getMonth() && 
            date === today.getDate()) {
            day.classList.add('today');
        }
        
        // 선택된 날짜 체크
        if (selectedDate === dateKey) {
            day.classList.add('selected');
        }
        
        // 일정이 있는 날짜 체크
        if (schedules[dateKey] && schedules[dateKey].length > 0) {
            day.classList.add('has-schedule');
        }
        
        // 날짜 클릭 이벤트
        day.addEventListener('click', () => {
            selectDate(dateKey);
        });
        
        calendarGrid.appendChild(day);
    }
    
    // 다음 달의 첫 날들
    const totalCells = calendarGrid.children.length;
    const remainingCells = 42 - totalCells; // 6주 * 7일 = 42
    for (let date = 1; date <= remainingCells; date++) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = date;
        calendarGrid.appendChild(day);
    }
}

// 날짜 선택
function selectDate(dateKey) {
    selectedDate = dateKey;
    renderCalendar();
    renderScheduleList();
    updateSelectedDateText();
}

// 선택된 날짜 텍스트 업데이트
function updateSelectedDateText() {
    const selectedDateText = document.getElementById('selectedDateText');
    if (selectedDate) {
        const [year, month, date] = selectedDate.split('-');
        const dateObj = new Date(year, month - 1, date);
        const dayOfWeek = dayLabels[dateObj.getDay()];
        selectedDateText.textContent = `${year}년 ${parseInt(month)}월 ${parseInt(date)}일 ${dayOfWeek}요일`;
    } else {
        selectedDateText.textContent = '날짜를 선택하세요';
    }
}

// 일정 추가
function addSchedule() {
    if (!selectedDate) {
        alert('날짜를 먼저 선택해주세요.');
        return;
    }
    
    const scheduleInput = document.getElementById('scheduleInput');
    const scheduleText = scheduleInput.value.trim();
    
    if (scheduleText === '') {
        alert('일정을 입력해주세요.');
        return;
    }
    
    if (!schedules[selectedDate]) {
        schedules[selectedDate] = [];
    }
    
    schedules[selectedDate].push({
        id: Date.now(),
        text: scheduleText,
        completed: false
    });
    
    saveSchedules();
    scheduleInput.value = '';
    renderCalendar();
    renderScheduleList();
}

// 일정 목록 렌더링
function renderScheduleList() {
    const scheduleList = document.getElementById('scheduleList');
    scheduleList.innerHTML = '';
    
    if (!selectedDate) {
        scheduleList.innerHTML = '<div class="empty-schedule">날짜를 선택하여 일정을 추가하세요</div>';
        return;
    }
    
    const dateSchedules = schedules[selectedDate] || [];
    
    if (dateSchedules.length === 0) {
        scheduleList.innerHTML = '<div class="empty-schedule">등록된 일정이 없습니다</div>';
        return;
    }
    
    dateSchedules.forEach(schedule => {
        const scheduleItem = document.createElement('div');
        scheduleItem.className = 'schedule-item';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'schedule-checkbox';
        checkbox.checked = schedule.completed;
        checkbox.addEventListener('change', () => {
            toggleSchedule(schedule.id);
        });
        
        const scheduleText = document.createElement('span');
        scheduleText.className = 'schedule-text';
        if (schedule.completed) {
            scheduleText.classList.add('completed');
        }
        scheduleText.textContent = schedule.text;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '삭제';
        deleteBtn.addEventListener('click', () => {
            deleteSchedule(schedule.id);
        });
        
        scheduleItem.appendChild(checkbox);
        scheduleItem.appendChild(scheduleText);
        scheduleItem.appendChild(deleteBtn);
        
        scheduleList.appendChild(scheduleItem);
    });
}

// 일정 완료 토글
function toggleSchedule(scheduleId) {
    const dateSchedules = schedules[selectedDate];
    const schedule = dateSchedules.find(s => s.id === scheduleId);
    if (schedule) {
        schedule.completed = !schedule.completed;
        saveSchedules();
        renderScheduleList();
    }
}

// 일정 삭제
function deleteSchedule(scheduleId) {
    if (confirm('이 일정을 삭제하시겠습니까?')) {
        schedules[selectedDate] = schedules[selectedDate].filter(s => s.id !== scheduleId);
        
        // 일정이 없으면 해당 날짜 키 삭제
        if (schedules[selectedDate].length === 0) {
            delete schedules[selectedDate];
        }
        
        saveSchedules();
        renderCalendar();
        renderScheduleList();
    }
}

// 일정 저장 (로컬 스토리지)
function saveSchedules() {
    localStorage.setItem('diarySchedules', JSON.stringify(schedules));
}

