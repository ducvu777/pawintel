import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "scanner": "AI Scanner",
        "encyclopedia": "Encyclopedia",
        "vet": "Vet Locator",
        "signin": "Sign In",
        "logout": "Logout"
      },
      "home": {
        "badge": "PawIntel AI v2.0 is live",
        "title1": "Discover Your Perfect",
        "title2": "Canine Companion",
        "desc": "Experience the future of pet care. Upload a photo for instant AI breed identification, get personalized recommendations, and chat with our smart veterinary assistant.",
        "placeholder": "e.g., 'Friendly dogs for small apartments...'",
        "ask_ai": "Ask AI",
        "popular": "Popular:",
        "breed_guide": "Breed Guide",
        "find_vets": "Find Vets",
        "identified": "Breed Identified",
        "match": "Golden Retriever • 99.2% Match",
        "assistant": "PawBot Assistant",
        "online": "Online & Ready"
      },
      "scanner": {
        "title1": "What breed is",
        "title2": "my dog?",
        "desc": "Upload a photo and our AI compares your dog against 120 breeds, taking only a few seconds.",
        "drop": "Drop a photo here, or tap to choose",
        "format": "JPG or PNG. One dog per photo works best.",
        "button": "Identify my dog",
        "analyzing": "Analyzing image...",
        "origin": "Origin:",
        "life": "Life:",
        "behavior": "Behavior:",
        "temperament": "Temperament:",
        "care": "Care Requirements:",
        "scan_another": "Scan another image",
        "free": "Free",
        "no_photos": "No photos stored",
        "fast": "Fast results",
        "error_identifying": "Error identifying image.",
        "error_connecting": "Error connecting to server.",
        "ready": "Ready. Hit the button below.",
        "select_image": "Select an image",
        "takes_after": "Here's who your dog takes after",
        "takes_after_desc": "The three closest breed matches, ranked by visual similarity.",
        "closest_match": "Closest match",
        "visual_similarity": "visual similarity",
        "breed_details": "Breed Details"
      },
      "encyclopedia": {
        "title1": "All breeds we",
        "title2": "recognize",
        "desc": "These are the reference breeds our AI was trained on. Hover over any card to see more details.",
        "button": "Identify a breed",
        "loading": "Loading breeds from database...",
        "origin": "Origin:",
        "life": "Life:",
        "behavior": "Behavior:"
      },
      "vet": {
        "title1": "Find",
        "title2": "Vet Clinics",
        "desc": "Find trusted veterinarians and pet clinics near you. Powered by OpenStreetMap API.",
        "placeholder": "Enter zip code or city...",
        "search": "Search",
        "locate_me": "Locate Me",
        "you_are_here": "You are here",
        "nearby_clinics": "Nearby Clinics",
        "no_clinics": "No clinics found. Try searching or locating yourself.",
        "searching": "Searching for clinics..."
      },
      "chatbot": {
        "hello": "Hello! I'm PawBot. How can I help you and your furry friend today?",
        "error": "Oops, I'm having trouble connecting right now.",
        "error_general": "Sorry, an error occurred.",
        "title": "PawBot AI",
        "placeholder": "Type your question..."
      },
      "auth": {
        "login": "Welcome Back",
        "register": "Create Account",
        "subtitle_login": "Log in to experience AI",
        "subtitle_register": "Register to get started",
        "name": "Full Name",
        "name_placeholder": "Your name",
        "email": "Email Address",
        "password": "Password",
        "password_placeholder_login": "Enter password",
        "password_placeholder_register": "At least 6 characters",
        "confirm_password": "Confirm Password",
        "confirm_password_placeholder": "Confirm your password",
        "login_btn": "Sign In",
        "register_btn": "Create Account",
        "no_account": "Don't have an account?",
        "has_account": "Already have an account?",
        "register_link": "Sign up here",
        "login_link": "Log in here",
        "register_success": "Registration successful. Please log in.",
        "password_mismatch": "Passwords do not match."
      }
    }
  },
  vi: {
    translation: {
      "nav": {
        "home": "Trang chủ",
        "scanner": "Nhận diện AI",
        "encyclopedia": "Bách khoa toàn thư",
        "vet": "Tìm phòng khám",
        "signin": "Đăng nhập",
        "logout": "Đăng xuất"
      },
      "home": {
        "badge": "PawIntel AI v2.0 đã ra mắt",
        "title1": "Khám phá người bạn",
        "title2": "Đồng hành hoàn hảo",
        "desc": "Trải nghiệm tương lai của việc chăm sóc thú cưng. Tải ảnh lên để AI nhận diện giống chó ngay lập tức, nhận đề xuất cá nhân hóa, và trò chuyện với trợ lý thú y thông minh của chúng tôi.",
        "placeholder": "VD: 'Chó thân thiện cho căn hộ nhỏ...'",
        "ask_ai": "Hỏi AI",
        "popular": "Phổ biến:",
        "breed_guide": "Hướng dẫn giống",
        "find_vets": "Tìm phòng khám",
        "identified": "Đã nhận diện",
        "match": "Golden Retriever • Khớp 99.2%",
        "assistant": "Trợ lý PawBot",
        "online": "Trực tuyến & Sẵn sàng"
      },
      "scanner": {
        "title1": "Chó của tôi",
        "title2": "giống gì?",
        "desc": "Tải một bức ảnh lên và AI của chúng tôi sẽ so sánh chó của bạn với 120 giống chó, chỉ mất vài giây.",
        "drop": "Thả ảnh vào đây, hoặc nhấn để chọn",
        "format": "JPG hoặc PNG. Mỗi ảnh một con chó sẽ tốt nhất.",
        "button": "Nhận diện chó của tôi",
        "analyzing": "Đang phân tích hình ảnh...",
        "origin": "Xuất xứ:",
        "life": "Tuổi thọ:",
        "behavior": "Hành vi:",
        "temperament": "Tính cách:",
        "care": "Chăm sóc:",
        "scan_another": "Quét ảnh khác",
        "free": "Miễn phí",
        "no_photos": "Không lưu ảnh",
        "fast": "Kết quả nhanh chóng",
        "error_identifying": "Lỗi khi nhận diện hình ảnh.",
        "error_connecting": "Lỗi kết nối máy chủ.",
        "ready": "Đã sẵn sàng. Nhấn nút bên dưới.",
        "select_image": "Chọn một hình ảnh",
        "takes_after": "Chó của bạn trông giống ai nhất",
        "takes_after_desc": "Ba giống chó có độ tương đồng ngoại hình cao nhất.",
        "closest_match": "Giống nhất",
        "visual_similarity": "độ tương đồng",
        "breed_details": "Chi tiết giống"
      },
      "encyclopedia": {
        "title1": "Tất cả các giống",
        "title2": "chúng tôi nhận diện",
        "desc": "Đây là những giống chó tham chiếu mà AI của chúng tôi đã được huấn luyện. Di chuột qua thẻ để xem thêm chi tiết.",
        "button": "Nhận diện giống chó",
        "loading": "Đang tải các giống chó từ cơ sở dữ liệu...",
        "origin": "Xuất xứ:",
        "life": "Tuổi thọ:",
        "behavior": "Hành vi:"
      },
      "vet": {
        "title1": "Tìm phòng khám",
        "title2": "Thú y",
        "desc": "Tìm các bác sĩ thú y và phòng khám thú cưng uy tín gần bạn. Được cung cấp bởi OpenStreetMap API.",
        "placeholder": "Nhập mã bưu điện hoặc thành phố...",
        "search": "Tìm kiếm",
        "locate_me": "Vị trí của tôi",
        "you_are_here": "Bạn đang ở đây",
        "nearby_clinics": "Phòng khám lân cận",
        "no_clinics": "Không tìm thấy phòng khám nào. Thử tìm kiếm hoặc định vị lại.",
        "searching": "Đang tìm phòng khám..."
      },
      "chatbot": {
        "hello": "Xin chào! Tôi là PawBot. Tôi có thể giúp gì cho bạn và người bạn lắm lông của bạn hôm nay?",
        "error": "Rất tiếc, tôi đang gặp sự cố kết nối ngay lúc này.",
        "error_general": "Xin lỗi, đã xảy ra lỗi.",
        "title": "PawBot AI",
        "placeholder": "Nhập câu hỏi của bạn..."
      },
      "auth": {
        "login": "Đăng nhập",
        "register": "Tạo tài khoản",
        "subtitle_login": "Đăng nhập để trải nghiệm AI",
        "subtitle_register": "Đăng ký để bắt đầu trải nghiệm",
        "name": "Họ và tên",
        "name_placeholder": "Tên của bạn",
        "email": "Địa chỉ Email",
        "password": "Mật khẩu",
        "password_placeholder_login": "Nhập mật khẩu",
        "password_placeholder_register": "Tối thiểu 6 ký tự",
        "confirm_password": "Nhập lại mật khẩu",
        "confirm_password_placeholder": "Nhập lại mật khẩu",
        "login_btn": "Đăng nhập",
        "register_btn": "Đăng ký",
        "no_account": "Chưa có tài khoản?",
        "has_account": "Đã có tài khoản?",
        "register_link": "Đăng ký ngay",
        "login_link": "Đăng nhập ngay",
        "register_success": "Đăng ký thành công. Vui lòng đăng nhập.",
        "password_mismatch": "Mật khẩu không khớp."
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
