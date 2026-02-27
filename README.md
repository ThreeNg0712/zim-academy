This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

---

# ParallaxCarousel — Ghi chú kỹ thuật

## Tại sao không dùng thư viện?

Mình đã thử nhìn qua các thư viện sẵn có trước khi tự build. `react-native-snap-carousel` thì đã deprecated lâu rồi, không ai maintain. `react-native-reanimated-carousel` thì ngon nhưng kéo theo cả Reanimated + Gesture Handler, khá nặng nếu project chỉ cần mỗi cái carousel này. `react-native-pager-view` thì native mượt thật nhưng không làm được kiểu hiển thị half-item ở 2 bên.

Cuối cùng tự build bằng `Animated.FlatList` + `interpolate` thì vừa nhẹ, vừa kiểm soát được mọi thứ mình muốn.

## Cách parallax hoạt động

Ý tưởng đơn giản thôi: lắng nghe `scrollX` của FlatList, rồi dùng `interpolate` để tính ra offset translate cho ảnh thumbnail bên trong mỗi item. Khi scroll sang phải thì ảnh dịch nhẹ sang trái, tạo cảm giác chiều sâu. Vì dùng `useNativeDriver: true` nên animation chạy trên native thread, không bị JS lag ảnh hưởng.

Ngoài parallax, mỗi item còn có scale và opacity thay đổi theo vị trí — active item thì to và rõ, 2 bên thì nhỏ và mờ hơn một chút. Cái này tạo cảm giác "focus" mà không cần code gì phức tạp.

## Video thì xử lý kiểu gì?

Phần video hơi tricky vì native player khá tốn tài nguyên. Mình dùng `hasEverPlayed` flag để chỉ mount `VideoPlayer` sau khi user nhấn play lần đầu — trước đó chỉ show thumbnail thôi. Sau khi mount rồi thì không bao giờ unmount nữa, scroll đi đâu thì chỉ pause/play chứ không destroy. Cách này tránh được việc native player bị tạo đi tạo lại mỗi lần scroll.

## Snap và hiển thị half-item

Không dùng `pagingEnabled` mà dùng `snapToOffsets` tự tính, vì `pagingEnabled` nó snap theo screen width chứ không theo item width. Cái này giúp 2 item ở 2 bên vẫn nhìn thấy được một nửa mà snap vẫn đúng vị trí.

## Nếu sau này muốn dùng thư viện

- **[react-native-reanimated-carousel](https://github.com/dohooo/react-native-reanimated-carousel)** — cái này ngon nhất nếu project đã có sẵn Reanimated. Có parallax preset, animation rất mượt.
- **[@shopify/flash-list](https://github.com/Shopify/flash-list)** — nếu list items rất dài thì có thể swap `Animated.FlatList` sang cái này, render nhanh hơn nhiều, API gần như giống hệt.
- **[react-native-pager-view](https://github.com/callstack/react-native-pager-view)** — nếu không cần half-visible item thì cái này native và mượt hơn FlatList.
