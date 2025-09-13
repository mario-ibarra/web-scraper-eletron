/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
self["webpackHotUpdatemy_ai_swiss_knife_v2"]("main_window",{

/***/ "./src/shared/components/common/ChatHistoryWindow.jsx":
/*!************************************************************!*\
  !*** ./src/shared/components/common/ChatHistoryWindow.jsx ***!
  \************************************************************/
/***/ (() => {

eval("{//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiLi9zcmMvc2hhcmVkL2NvbXBvbmVudHMvY29tbW9uL0NoYXRIaXN0b3J5V2luZG93LmpzeCIsIm5hbWVzIjpbXSwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsid2VicGFjazovL215LWFpLXN3aXNzLWtuaWZlLXYyLy4vc3JjL3NoYXJlZC9jb21wb25lbnRzL2NvbW1vbi9DaGF0SGlzdG9yeVdpbmRvdy5qc3g/OGY4YSJdLCJzb3VyY2VzQ29udGVudCI6WyIiXSwibWFwcGluZ3MiOiIiLCJpZ25vcmVMaXN0IjpbXX0=\n//# sourceURL=webpack-internal:///./src/shared/components/common/ChatHistoryWindow.jsx\n\n}");

/***/ }),

/***/ "./src/shared/components/layout/AppLayout.jsx":
/*!****************************************************!*\
  !*** ./src/shared/components/layout/AppLayout.jsx ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ \"./node_modules/react/index.js\");\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var _core_contexts_AppContext__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @core/contexts/AppContext */ \"./src/core/contexts/AppContext.jsx\");\n/* harmony import */ var _Sidebar__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./Sidebar */ \"./src/shared/components/layout/Sidebar.jsx\");\n/* harmony import */ var _features_chat_components_ChatWindow__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @features/chat/components/ChatWindow */ \"./src/features/chat/components/ChatWindow.jsx\");\n/* harmony import */ var _shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @shared/components/common/ChatHistoryWindow */ \"./src/shared/components/common/ChatHistoryWindow.jsx\");\n/* harmony import */ var _shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_4__);\n/* harmony import */ var _features_documents_DocumentView__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @features/documents/DocumentView */ \"./src/features/documents/DocumentView.jsx\");\n/* harmony import */ var _features_videos_VideoView__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @features/videos/VideoView */ \"./src/features/videos/VideoView.jsx\");\n/* harmony import */ var _features_agents_AgentView__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @features/agents/AgentView */ \"./src/features/agents/AgentView.jsx\");\n/* harmony import */ var _features_ml_MLView__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @features/ml/MLView */ \"./src/features/ml/MLView.jsx\");\nfunction _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }\nfunction _nonIterableRest() { throw new TypeError(\"Invalid attempt to destructure non-iterable instance.\\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.\"); }\nfunction _unsupportedIterableToArray(r, a) { if (r) { if (\"string\" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return \"Object\" === t && r.constructor && (t = r.constructor.name), \"Map\" === t || \"Set\" === t ? Array.from(r) : \"Arguments\" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }\nfunction _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }\nfunction _iterableToArrayLimit(r, l) { var t = null == r ? null : \"undefined\" != typeof Symbol && r[Symbol.iterator] || r[\"@@iterator\"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t[\"return\"] && (u = t[\"return\"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }\nfunction _arrayWithHoles(r) { if (Array.isArray(r)) return r; }\n// src/shared/components/layout/AppLayout.jsx\n\n\n\n// Import all the necessary components\n\n\n\n\n\n\n\nvar AppLayout = function AppLayout() {\n  var _useState = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('chat'),\n    _useState2 = _slicedToArray(_useState, 2),\n    activeView = _useState2[0],\n    setActiveView = _useState2[1];\n  var _useAppContext = (0,_core_contexts_AppContext__WEBPACK_IMPORTED_MODULE_1__.useAppContext)(),\n    chats = _useAppContext.chats,\n    handleNewChat = _useAppContext.handleNewChat,\n    onSelectChat = _useAppContext.onSelectChat,\n    currentChatId = _useAppContext.currentChatId,\n    currentChat = _useAppContext.currentChat,\n    handleRenameChat = _useAppContext.handleRenameChat,\n    handleDeleteChat = _useAppContext.handleDeleteChat;\n\n  // --- DERIVED HANDLERS ---\n  // These functions combine context logic with local state changes.\n\n  // For the \"New Chat\" button\n  var createNewChatAndSwitchView = function createNewChatAndSwitchView() {\n    handleNewChat();\n    setActiveView('chat');\n  };\n\n  // For selecting an existing chat from the history\n  var selectChatAndSwitchView = function selectChatAndSwitchView(id) {\n    onSelectChat(id);\n    setActiveView('chat');\n  };\n\n  // For navigating to non-chat views like \"Documents\"\n  var handleNavigate = function handleNavigate(view) {\n    setActiveView(view);\n  };\n\n  // Helper function to render the correct view in the main content area\n  var renderActiveView = function renderActiveView() {\n    switch (activeView) {\n      case 'chat':\n        // The key prop is essential for resetting the ChatWindow's state when the chat ID changes.\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_chat_components_ChatWindow__WEBPACK_IMPORTED_MODULE_3__[\"default\"], {\n          key: currentChatId,\n          onNewChat: createNewChatAndSwitchView\n        });\n      case 'history':\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement((_shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_4___default()), {\n          onRenameChat: handleRenameChat,\n          onDeleteChat: handleDeleteChat\n        });\n      case 'documents':\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_documents_DocumentView__WEBPACK_IMPORTED_MODULE_5__[\"default\"], null);\n      case 'videos':\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_videos_VideoView__WEBPACK_IMPORTED_MODULE_6__[\"default\"], null);\n      case 'agents':\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_agents_AgentView__WEBPACK_IMPORTED_MODULE_7__[\"default\"], null);\n      case 'ml':\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_ml_MLView__WEBPACK_IMPORTED_MODULE_8__[\"default\"], null);\n      default:\n        // Default to the chat view if something goes wrong\n        return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_features_chat_components_ChatWindow__WEBPACK_IMPORTED_MODULE_3__[\"default\"], {\n          key: currentChatId,\n          onNewChat: createNewChatAndSwitchView\n        });\n    }\n  };\n  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"flex h-screen w-screen bg-gray-900 text-white overflow-hidden\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_Sidebar__WEBPACK_IMPORTED_MODULE_2__[\"default\"], {\n    chats: chats,\n    onNewChat: createNewChatAndSwitchView,\n    onSelectChat: selectChatAndSwitchView,\n    onNavigate: handleNavigate\n\n    // Pass state down for UI purposes (e.g., highlighting the active chat)\n    ,\n    activeChat: currentChat\n\n    // Placeholder for settings\n    ,\n    onOpenSettings: function onOpenSettings() {\n      return alert('Settings clicked!');\n    }\n  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"main\", {\n    className: \"flex-1 h-full min-w-0\"\n  }, renderActiveView()));\n};\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AppLayout);//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiLi9zcmMvc2hhcmVkL2NvbXBvbmVudHMvbGF5b3V0L0FwcExheW91dC5qc3giLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFDd0M7QUFDa0I7O0FBRTFEO0FBQ2dDO0FBQzhCO0FBQ2M7QUFDaEI7QUFDVDtBQUNBO0FBQ1Y7QUFFekMsSUFBTVUsU0FBUyxHQUFHLFNBQVpBLFNBQVNBLENBQUEsRUFBUztFQUN0QixJQUFBQyxTQUFBLEdBQW9DViwrQ0FBUSxDQUFDLE1BQU0sQ0FBQztJQUFBVyxVQUFBLEdBQUFDLGNBQUEsQ0FBQUYsU0FBQTtJQUE3Q0csVUFBVSxHQUFBRixVQUFBO0lBQUVHLGFBQWEsR0FBQUgsVUFBQTtFQUVoQyxJQUFBSSxjQUFBLEdBUUlkLHdFQUFhLENBQUMsQ0FBQztJQVBqQmUsS0FBSyxHQUFBRCxjQUFBLENBQUxDLEtBQUs7SUFDSEMsYUFBYSxHQUFBRixjQUFBLENBQWJFLGFBQWE7SUFDYkMsWUFBWSxHQUFBSCxjQUFBLENBQVpHLFlBQVk7SUFDWkMsYUFBYSxHQUFBSixjQUFBLENBQWJJLGFBQWE7SUFDYkMsV0FBVyxHQUFBTCxjQUFBLENBQVhLLFdBQVc7SUFDWEMsZ0JBQWdCLEdBQUFOLGNBQUEsQ0FBaEJNLGdCQUFnQjtJQUNoQkMsZ0JBQWdCLEdBQUFQLGNBQUEsQ0FBaEJPLGdCQUFnQjs7RUFJcEI7RUFDQTs7RUFFQTtFQUNBLElBQU1DLDBCQUEwQixHQUFHLFNBQTdCQSwwQkFBMEJBLENBQUEsRUFBUztJQUN2Q04sYUFBYSxDQUFDLENBQUM7SUFDZkgsYUFBYSxDQUFDLE1BQU0sQ0FBQztFQUN2QixDQUFDOztFQUVEO0VBQ0EsSUFBTVUsdUJBQXVCLEdBQUcsU0FBMUJBLHVCQUF1QkEsQ0FBSUMsRUFBRSxFQUFLO0lBQ3RDUCxZQUFZLENBQUNPLEVBQUUsQ0FBQztJQUNoQlgsYUFBYSxDQUFDLE1BQU0sQ0FBQztFQUN2QixDQUFDOztFQUVEO0VBQ0EsSUFBTVksY0FBYyxHQUFHLFNBQWpCQSxjQUFjQSxDQUFJQyxJQUFJLEVBQUs7SUFDL0JiLGFBQWEsQ0FBQ2EsSUFBSSxDQUFDO0VBQ3JCLENBQUM7O0VBSUQ7RUFDQSxJQUFNQyxnQkFBZ0IsR0FBRyxTQUFuQkEsZ0JBQWdCQSxDQUFBLEVBQVM7SUFDN0IsUUFBUWYsVUFBVTtNQUNoQixLQUFLLE1BQU07UUFDVDtRQUNBLG9CQUFPZCwwREFBQSxDQUFDSSw0RUFBVTtVQUFDMkIsR0FBRyxFQUFFWCxhQUFjO1VBQUNZLFNBQVMsRUFBRVI7UUFBMkIsQ0FBRSxDQUFDO01BQ2xGLEtBQUssU0FBUztRQUNaLG9CQUFPeEIsMERBQUEsQ0FBQ0ssb0ZBQWlCO1VBQ3ZCNEIsWUFBWSxFQUFFWCxnQkFBaUI7VUFDL0JZLFlBQVksRUFBRVg7UUFBaUIsQ0FDaEMsQ0FBQztNQUNKLEtBQUssV0FBVztRQUNkLG9CQUFPdkIsMERBQUEsQ0FBQ00sd0VBQVksTUFBRSxDQUFDO01BQ3pCLEtBQUssUUFBUTtRQUNYLG9CQUFPTiwwREFBQSxDQUFDTyxrRUFBUyxNQUFFLENBQUM7TUFDdEIsS0FBSyxRQUFRO1FBQ1gsb0JBQU9QLDBEQUFBLENBQUNRLGtFQUFTLE1BQUUsQ0FBQztNQUN0QixLQUFLLElBQUk7UUFDUCxvQkFBT1IsMERBQUEsQ0FBQ1MsMkRBQU0sTUFBRSxDQUFDO01BQ25CO1FBQ0U7UUFDQSxvQkFBT1QsMERBQUEsQ0FBQ0ksNEVBQVU7VUFBQzJCLEdBQUcsRUFBRVgsYUFBYztVQUFDWSxTQUFTLEVBQUVSO1FBQTJCLENBQUUsQ0FBQztJQUNwRjtFQUNGLENBQUM7RUFFRCxvQkFDRXhCLDBEQUFBO0lBQUttQyxTQUFTLEVBQUM7RUFBK0QsZ0JBQzVFbkMsMERBQUEsQ0FBQ0csZ0RBQU87SUFDTmMsS0FBSyxFQUFJQSxLQUFNO0lBQ2ZlLFNBQVMsRUFBRVIsMEJBQTJCO0lBQ3RDTCxZQUFZLEVBQUVNLHVCQUF3QjtJQUN0Q1csVUFBVSxFQUFFVDs7SUFFWjtJQUFBO0lBQ0FVLFVBQVUsRUFBRWhCOztJQUVaO0lBQUE7SUFDQWlCLGNBQWMsRUFBRSxTQUFoQkEsY0FBY0EsQ0FBQTtNQUFBLE9BQVFDLEtBQUssQ0FBQyxtQkFBbUIsQ0FBQztJQUFBO0VBQUMsQ0FDbEQsQ0FBQyxlQUNGdkMsMERBQUE7SUFBTW1DLFNBQVMsRUFBQztFQUF1QixHQUNwQ04sZ0JBQWdCLENBQUMsQ0FDZCxDQUNILENBQUM7QUFFVixDQUFDO0FBRUQsaUVBQWVuQixTQUFTIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vbXktYWktc3dpc3Mta25pZmUtdjIvLi9zcmMvc2hhcmVkL2NvbXBvbmVudHMvbGF5b3V0L0FwcExheW91dC5qc3g/NjJhNCJdLCJzb3VyY2VzQ29udGVudCI6WyIvLyBzcmMvc2hhcmVkL2NvbXBvbmVudHMvbGF5b3V0L0FwcExheW91dC5qc3hcclxuaW1wb3J0IFJlYWN0LCB7IHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xyXG5pbXBvcnQgeyB1c2VBcHBDb250ZXh0IH0gZnJvbSAnQGNvcmUvY29udGV4dHMvQXBwQ29udGV4dCc7XHJcblxyXG4vLyBJbXBvcnQgYWxsIHRoZSBuZWNlc3NhcnkgY29tcG9uZW50c1xyXG5pbXBvcnQgU2lkZWJhciBmcm9tICcuL1NpZGViYXInO1xyXG5pbXBvcnQgQ2hhdFdpbmRvdyBmcm9tICdAZmVhdHVyZXMvY2hhdC9jb21wb25lbnRzL0NoYXRXaW5kb3cnO1xyXG5pbXBvcnQgQ2hhdEhpc3RvcnlXaW5kb3cgZnJvbSAnQHNoYXJlZC9jb21wb25lbnRzL2NvbW1vbi9DaGF0SGlzdG9yeVdpbmRvdyc7XHJcbmltcG9ydCBEb2N1bWVudFZpZXcgZnJvbSAnQGZlYXR1cmVzL2RvY3VtZW50cy9Eb2N1bWVudFZpZXcnO1xyXG5pbXBvcnQgVmlkZW9WaWV3IGZyb20gJ0BmZWF0dXJlcy92aWRlb3MvVmlkZW9WaWV3JztcclxuaW1wb3J0IEFnZW50VmlldyBmcm9tICdAZmVhdHVyZXMvYWdlbnRzL0FnZW50Vmlldyc7XHJcbmltcG9ydCBNTFZpZXcgZnJvbSAnQGZlYXR1cmVzL21sL01MVmlldyc7XHJcblxyXG5jb25zdCBBcHBMYXlvdXQgPSAoKSA9PiB7XHJcbiAgY29uc3QgW2FjdGl2ZVZpZXcsIHNldEFjdGl2ZVZpZXddID0gdXNlU3RhdGUoJ2NoYXQnKTsgXHJcblxyXG4gIGNvbnN0IHtcclxuICAgIGNoYXRzLFxyXG4gICAgICBoYW5kbGVOZXdDaGF0LFxyXG4gICAgICBvblNlbGVjdENoYXQsXHJcbiAgICAgIGN1cnJlbnRDaGF0SWQsXHJcbiAgICAgIGN1cnJlbnRDaGF0LFxyXG4gICAgICBoYW5kbGVSZW5hbWVDaGF0LFxyXG4gICAgICBoYW5kbGVEZWxldGVDaGF0XHJcbiAgfSA9IHVzZUFwcENvbnRleHQoKTtcclxuXHJcblxyXG4gIC8vIC0tLSBERVJJVkVEIEhBTkRMRVJTIC0tLVxyXG4gIC8vIFRoZXNlIGZ1bmN0aW9ucyBjb21iaW5lIGNvbnRleHQgbG9naWMgd2l0aCBsb2NhbCBzdGF0ZSBjaGFuZ2VzLlxyXG5cclxuICAvLyBGb3IgdGhlIFwiTmV3IENoYXRcIiBidXR0b25cclxuICBjb25zdCBjcmVhdGVOZXdDaGF0QW5kU3dpdGNoVmlldyA9ICgpID0+IHtcclxuICAgIGhhbmRsZU5ld0NoYXQoKTtcclxuICAgIHNldEFjdGl2ZVZpZXcoJ2NoYXQnKTtcclxuICB9O1xyXG5cclxuICAvLyBGb3Igc2VsZWN0aW5nIGFuIGV4aXN0aW5nIGNoYXQgZnJvbSB0aGUgaGlzdG9yeVxyXG4gIGNvbnN0IHNlbGVjdENoYXRBbmRTd2l0Y2hWaWV3ID0gKGlkKSA9PiB7XHJcbiAgICBvblNlbGVjdENoYXQoaWQpO1xyXG4gICAgc2V0QWN0aXZlVmlldygnY2hhdCcpO1xyXG4gIH07XHJcblxyXG4gIC8vIEZvciBuYXZpZ2F0aW5nIHRvIG5vbi1jaGF0IHZpZXdzIGxpa2UgXCJEb2N1bWVudHNcIlxyXG4gIGNvbnN0IGhhbmRsZU5hdmlnYXRlID0gKHZpZXcpID0+IHtcclxuICAgIHNldEFjdGl2ZVZpZXcodmlldyk7XHJcbiAgfTtcclxuXHJcblxyXG5cclxuICAvLyBIZWxwZXIgZnVuY3Rpb24gdG8gcmVuZGVyIHRoZSBjb3JyZWN0IHZpZXcgaW4gdGhlIG1haW4gY29udGVudCBhcmVhXHJcbiAgY29uc3QgcmVuZGVyQWN0aXZlVmlldyA9ICgpID0+IHtcclxuICAgIHN3aXRjaCAoYWN0aXZlVmlldykge1xyXG4gICAgICBjYXNlICdjaGF0JzpcclxuICAgICAgICAvLyBUaGUga2V5IHByb3AgaXMgZXNzZW50aWFsIGZvciByZXNldHRpbmcgdGhlIENoYXRXaW5kb3cncyBzdGF0ZSB3aGVuIHRoZSBjaGF0IElEIGNoYW5nZXMuXHJcbiAgICAgICAgcmV0dXJuIDxDaGF0V2luZG93IGtleT17Y3VycmVudENoYXRJZH0gb25OZXdDaGF0PXtjcmVhdGVOZXdDaGF0QW5kU3dpdGNoVmlld30gLz47XHJcbiAgICAgIGNhc2UgJ2hpc3RvcnknOlxyXG4gICAgICAgIHJldHVybiA8Q2hhdEhpc3RvcnlXaW5kb3dcclxuICAgICAgICAgIG9uUmVuYW1lQ2hhdD17aGFuZGxlUmVuYW1lQ2hhdH1cclxuICAgICAgICAgIG9uRGVsZXRlQ2hhdD17aGFuZGxlRGVsZXRlQ2hhdH1cclxuICAgICAgICAvPjtcclxuICAgICAgY2FzZSAnZG9jdW1lbnRzJzpcclxuICAgICAgICByZXR1cm4gPERvY3VtZW50VmlldyAvPjtcclxuICAgICAgY2FzZSAndmlkZW9zJzpcclxuICAgICAgICByZXR1cm4gPFZpZGVvVmlldyAvPjtcclxuICAgICAgY2FzZSAnYWdlbnRzJzpcclxuICAgICAgICByZXR1cm4gPEFnZW50VmlldyAvPjtcclxuICAgICAgY2FzZSAnbWwnOlxyXG4gICAgICAgIHJldHVybiA8TUxWaWV3IC8+O1xyXG4gICAgICBkZWZhdWx0OlxyXG4gICAgICAgIC8vIERlZmF1bHQgdG8gdGhlIGNoYXQgdmlldyBpZiBzb21ldGhpbmcgZ29lcyB3cm9uZ1xyXG4gICAgICAgIHJldHVybiA8Q2hhdFdpbmRvdyBrZXk9e2N1cnJlbnRDaGF0SWR9IG9uTmV3Q2hhdD17Y3JlYXRlTmV3Q2hhdEFuZFN3aXRjaFZpZXd9IC8+O1xyXG4gICAgfVxyXG4gIH07XHJcblxyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggaC1zY3JlZW4gdy1zY3JlZW4gYmctZ3JheS05MDAgdGV4dC13aGl0ZSBvdmVyZmxvdy1oaWRkZW5cIj5cclxuICAgICAgPFNpZGViYXJcclxuICAgICAgICBjaGF0cyA9IHtjaGF0c31cclxuICAgICAgICBvbk5ld0NoYXQ9e2NyZWF0ZU5ld0NoYXRBbmRTd2l0Y2hWaWV3fVxyXG4gICAgICAgIG9uU2VsZWN0Q2hhdD17c2VsZWN0Q2hhdEFuZFN3aXRjaFZpZXd9XHJcbiAgICAgICAgb25OYXZpZ2F0ZT17aGFuZGxlTmF2aWdhdGV9XHJcblxyXG4gICAgICAgIC8vIFBhc3Mgc3RhdGUgZG93biBmb3IgVUkgcHVycG9zZXMgKGUuZy4sIGhpZ2hsaWdodGluZyB0aGUgYWN0aXZlIGNoYXQpXHJcbiAgICAgICAgYWN0aXZlQ2hhdD17Y3VycmVudENoYXR9XHJcblxyXG4gICAgICAgIC8vIFBsYWNlaG9sZGVyIGZvciBzZXR0aW5nc1xyXG4gICAgICAgIG9uT3BlblNldHRpbmdzPXsoKSA9PiBhbGVydCgnU2V0dGluZ3MgY2xpY2tlZCEnKX1cclxuICAgICAgLz5cclxuICAgICAgPG1haW4gY2xhc3NOYW1lPVwiZmxleC0xIGgtZnVsbCBtaW4tdy0wXCI+XHJcbiAgICAgICAge3JlbmRlckFjdGl2ZVZpZXcoKX1cclxuICAgICAgPC9tYWluPlxyXG4gICAgPC9kaXY+XHJcbiAgKTtcclxufTtcclxuXHJcbmV4cG9ydCBkZWZhdWx0IEFwcExheW91dDsiXSwibmFtZXMiOlsiUmVhY3QiLCJ1c2VTdGF0ZSIsInVzZUFwcENvbnRleHQiLCJTaWRlYmFyIiwiQ2hhdFdpbmRvdyIsIkNoYXRIaXN0b3J5V2luZG93IiwiRG9jdW1lbnRWaWV3IiwiVmlkZW9WaWV3IiwiQWdlbnRWaWV3IiwiTUxWaWV3IiwiQXBwTGF5b3V0IiwiX3VzZVN0YXRlIiwiX3VzZVN0YXRlMiIsIl9zbGljZWRUb0FycmF5IiwiYWN0aXZlVmlldyIsInNldEFjdGl2ZVZpZXciLCJfdXNlQXBwQ29udGV4dCIsImNoYXRzIiwiaGFuZGxlTmV3Q2hhdCIsIm9uU2VsZWN0Q2hhdCIsImN1cnJlbnRDaGF0SWQiLCJjdXJyZW50Q2hhdCIsImhhbmRsZVJlbmFtZUNoYXQiLCJoYW5kbGVEZWxldGVDaGF0IiwiY3JlYXRlTmV3Q2hhdEFuZFN3aXRjaFZpZXciLCJzZWxlY3RDaGF0QW5kU3dpdGNoVmlldyIsImlkIiwiaGFuZGxlTmF2aWdhdGUiLCJ2aWV3IiwicmVuZGVyQWN0aXZlVmlldyIsImNyZWF0ZUVsZW1lbnQiLCJrZXkiLCJvbk5ld0NoYXQiLCJvblJlbmFtZUNoYXQiLCJvbkRlbGV0ZUNoYXQiLCJjbGFzc05hbWUiLCJvbk5hdmlnYXRlIiwiYWN0aXZlQ2hhdCIsIm9uT3BlblNldHRpbmdzIiwiYWxlcnQiXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///./src/shared/components/layout/AppLayout.jsx\n\n}");

/***/ }),

/***/ "./src/shared/components/layout/Sidebar.jsx":
/*!**************************************************!*\
  !*** ./src/shared/components/layout/Sidebar.jsx ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ \"./node_modules/react/index.js\");\n/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var _shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @shared/components/common/ChatHistoryWindow */ \"./src/shared/components/common/ChatHistoryWindow.jsx\");\n/* harmony import */ var _shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_shared_components_common_ChatHistoryWindow__WEBPACK_IMPORTED_MODULE_1__);\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/ArrowsPointingOutIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/ChatBubbleLeftRightIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/CogIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/DocumentTextIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/PencilSquareIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/UserGroupIcon.js\");\n/* harmony import */ var _heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @heroicons/react/24/outline */ \"./node_modules/@heroicons/react/24/outline/esm/VideoCameraIcon.js\");\n// src/components/sidebar/Sidebar.jsx\n\n\n\nvar Sidebar = function Sidebar(_ref) {\n  var chats = _ref.chats,\n    onNewChat = _ref.onNewChat,\n    onNavigate = _ref.onNavigate,\n    onOpenSettings = _ref.onOpenSettings,\n    activeChat = _ref.activeChat,\n    onSelectChat = _ref.onSelectChat;\n  return /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"flex flex-col h-full w-72 bg-gray-800 text-gray-300 p-3\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: onNewChat,\n    className: \"w-full flex items-center justify-center gap-2 p-2 mb-3 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_6__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"New Chat\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"border-b border-gray-700 mb-3\"\n  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"flex-shrink-0\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"h3\", {\n    className: \"text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2\"\n  }, \"Current Conversation\"), activeChat ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"p-2 mb-1 rounded cursor-pointer bg-gray-600 border-l-4 border-blue-400 pl-3 truncate\",\n    onClick: function onClick() {\n      return onSelectChat(activeChat.id);\n    },\n    title: activeChat.title\n  }, activeChat.title === 'New Chat' && activeChat.messages.length === 0 ? /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"span\", {\n    className: \"italic text-gray-400\"\n  }, \"Waiting for first message...\") : activeChat.title) : /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"px-2 py-1 text-sm text-gray-500\"\n  }, \"Click \\\"New Chat\\\" to start or select a past conversation from \\\"All Chats\\\".\")), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"flex-shrink-0 border-t border-gray-700 pt-2 mt-auto space-y-1\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: function onClick() {\n      return onNavigate('history');\n    },\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_3__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"All Chats\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: function onClick() {\n      return onNavigate('documents');\n    },\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_5__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"Documents\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: function onClick() {\n      return onNavigate('videos');\n    },\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_8__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"Videos\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: function onClick() {\n      return onNavigate('agents');\n    },\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_7__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"Agents at Work\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: function onClick() {\n      return onNavigate('ml');\n    },\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_2__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"Machine Learning\"), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"button\", {\n    onClick: onOpenSettings,\n    className: \"w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2 mt-2\"\n  }, /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(\"div\", {\n    className: \"border-b border-gray-700 mb-3\"\n  }), /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_heroicons_react_24_outline__WEBPACK_IMPORTED_MODULE_4__[\"default\"], {\n    className: \"h-5 w-5\"\n  }), \"Settings\")));\n};\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Sidebar);//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiLi9zcmMvc2hhcmVkL2NvbXBvbmVudHMvbGF5b3V0L1NpZGViYXIuanN4IiwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQzBCO0FBQ2tEO0FBU3ZDO0FBRXJDLElBQU1TLE9BQU8sR0FBRyxTQUFWQSxPQUFPQSxDQUFBQyxJQUFBLEVBT1A7RUFBQSxJQU5KQyxLQUFLLEdBQUFELElBQUEsQ0FBTEMsS0FBSztJQUNMQyxTQUFTLEdBQUFGLElBQUEsQ0FBVEUsU0FBUztJQUNUQyxVQUFVLEdBQUFILElBQUEsQ0FBVkcsVUFBVTtJQUNWQyxjQUFjLEdBQUFKLElBQUEsQ0FBZEksY0FBYztJQUNkQyxVQUFVLEdBQUFMLElBQUEsQ0FBVkssVUFBVTtJQUNWQyxZQUFZLEdBQUFOLElBQUEsQ0FBWk0sWUFBWTtFQUVaLG9CQUNFaEIsMERBQUE7SUFBS2tCLFNBQVMsRUFBQztFQUF5RCxnQkFFdEVsQiwwREFBQTtJQUNFbUIsT0FBTyxFQUFFUCxTQUFVO0lBQ25CTSxTQUFTLEVBQUM7RUFBOEgsZ0JBRXhJbEIsMERBQUEsQ0FBQ0UsbUVBQWdCO0lBQUNnQixTQUFTLEVBQUM7RUFBUyxDQUFFLENBQUMsWUFFbEMsQ0FBQyxlQUVUbEIsMERBQUE7SUFBS2tCLFNBQVMsRUFBQztFQUErQixDQUFNLENBQUMsZUFHckRsQiwwREFBQTtJQUFLa0IsU0FBUyxFQUFDO0VBQWUsZ0JBQzVCbEIsMERBQUE7SUFBSWtCLFNBQVMsRUFBQztFQUF3RSxHQUFDLHNCQUVuRixDQUFDLEVBQ0pILFVBQVUsZ0JBQ1RmLDBEQUFBO0lBQ0VrQixTQUFTLEVBQUMsc0ZBQXNGO0lBQ2hHQyxPQUFPLEVBQUUsU0FBVEEsT0FBT0EsQ0FBQTtNQUFBLE9BQVFILFlBQVksQ0FBQ0QsVUFBVSxDQUFDSyxFQUFFLENBQUM7SUFBQSxDQUFDO0lBQzNDQyxLQUFLLEVBQUVOLFVBQVUsQ0FBQ007RUFBTSxHQUV2Qk4sVUFBVSxDQUFDTSxLQUFLLEtBQUssVUFBVSxJQUFJTixVQUFVLENBQUNPLFFBQVEsQ0FBQ0MsTUFBTSxLQUFLLENBQUMsZ0JBQ2hFdkIsMERBQUE7SUFBTWtCLFNBQVMsRUFBQztFQUFzQixHQUFDLDhCQUFrQyxDQUFDLEdBQzFFSCxVQUFVLENBQUNNLEtBRVosQ0FBQyxnQkFFTnJCLDBEQUFBO0lBQUtrQixTQUFTLEVBQUM7RUFBaUMsR0FBQywrRUFFNUMsQ0FFSixDQUFDLGVBR05sQiwwREFBQTtJQUFLa0IsU0FBUyxFQUFDO0VBQStELGdCQUM1RWxCLDBEQUFBO0lBQ0VtQixPQUFPLEVBQUUsU0FBVEEsT0FBT0EsQ0FBQTtNQUFBLE9BQVFOLFVBQVUsQ0FBQyxTQUFTLENBQUM7SUFBQSxDQUFDO0lBQ3JDSyxTQUFTLEVBQUM7RUFBbUYsZ0JBRTdGbEIsMERBQUEsQ0FBQ0csbUVBQXVCO0lBQUNlLFNBQVMsRUFBQztFQUFTLENBQUUsQ0FBQyxhQUV6QyxDQUFDLGVBQ1RsQiwwREFBQTtJQUNFbUIsT0FBTyxFQUFFLFNBQVRBLE9BQU9BLENBQUE7TUFBQSxPQUFRTixVQUFVLENBQUMsV0FBVyxDQUFDO0lBQUEsQ0FBQztJQUN2Q0ssU0FBUyxFQUFDO0VBQW1GLGdCQUU3RmxCLDBEQUFBLENBQUNLLG1FQUFnQjtJQUFDYSxTQUFTLEVBQUM7RUFBUyxDQUFFLENBQUMsYUFFbEMsQ0FBQyxlQUNUbEIsMERBQUE7SUFDRW1CLE9BQU8sRUFBRSxTQUFUQSxPQUFPQSxDQUFBO01BQUEsT0FBUU4sVUFBVSxDQUFDLFFBQVEsQ0FBQztJQUFBLENBQUM7SUFDcENLLFNBQVMsRUFBQztFQUFtRixnQkFFN0ZsQiwwREFBQSxDQUFDSSxtRUFBZTtJQUFDYyxTQUFTLEVBQUM7RUFBUyxDQUFFLENBQUMsVUFFakMsQ0FBQyxlQUNUbEIsMERBQUE7SUFDRW1CLE9BQU8sRUFBRSxTQUFUQSxPQUFPQSxDQUFBO01BQUEsT0FBUU4sVUFBVSxDQUFDLFFBQVEsQ0FBQztJQUFBLENBQUM7SUFDcENLLFNBQVMsRUFBQztFQUFtRixnQkFFN0ZsQiwwREFBQSxDQUFDTSxtRUFBYTtJQUFDWSxTQUFTLEVBQUM7RUFBUyxDQUFFLENBQUMsa0JBRS9CLENBQUMsZUFDVGxCLDBEQUFBO0lBQ0VtQixPQUFPLEVBQUUsU0FBVEEsT0FBT0EsQ0FBQTtNQUFBLE9BQVFOLFVBQVUsQ0FBQyxJQUFJLENBQUM7SUFBQSxDQUFDO0lBQ2hDSyxTQUFTLEVBQUM7RUFBbUYsZ0JBRTdGbEIsMERBQUEsQ0FBQ1EsbUVBQXFCO0lBQUNVLFNBQVMsRUFBQztFQUFTLENBQUUsQ0FBQyxvQkFFdkMsQ0FBQyxlQUNUbEIsMERBQUE7SUFDRW1CLE9BQU8sRUFBRUwsY0FBZTtJQUN4QkksU0FBUyxFQUFDO0VBQXdGLGdCQUVsR2xCLDBEQUFBO0lBQUtrQixTQUFTLEVBQUM7RUFBK0IsQ0FBTSxDQUFDLGVBQ3JEbEIsMERBQUEsQ0FBQ08sbUVBQU87SUFBQ1csU0FBUyxFQUFDO0VBQVMsQ0FBRSxDQUFDLFlBRXpCLENBQ0wsQ0FDRixDQUFDO0FBRVYsQ0FBQztBQUVELGlFQUFlVCxPQUFPIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vbXktYWktc3dpc3Mta25pZmUtdjIvLi9zcmMvc2hhcmVkL2NvbXBvbmVudHMvbGF5b3V0L1NpZGViYXIuanN4P2FkNGYiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gc3JjL2NvbXBvbmVudHMvc2lkZWJhci9TaWRlYmFyLmpzeFxyXG5pbXBvcnQgUmVhY3QgZnJvbSAncmVhY3QnO1xyXG5pbXBvcnQgQ2hhdEhpc3RvcnlXaW5kb3cgZnJvbSAnQHNoYXJlZC9jb21wb25lbnRzL2NvbW1vbi9DaGF0SGlzdG9yeVdpbmRvdyc7XHJcbmltcG9ydCB7XHJcbiAgUGVuY2lsU3F1YXJlSWNvbixcclxuICBDaGF0QnViYmxlTGVmdFJpZ2h0SWNvbixcclxuICBWaWRlb0NhbWVyYUljb24sXHJcbiAgRG9jdW1lbnRUZXh0SWNvbixcclxuICBVc2VyR3JvdXBJY29uLFxyXG4gIENvZ0ljb24sXHJcbiAgQXJyb3dzUG9pbnRpbmdPdXRJY29uLFxyXG59IGZyb20gJ0BoZXJvaWNvbnMvcmVhY3QvMjQvb3V0bGluZSc7XHJcblxyXG5jb25zdCBTaWRlYmFyID0gKHtcclxuICBjaGF0cyxcclxuICBvbk5ld0NoYXQsXHJcbiAgb25OYXZpZ2F0ZSxcclxuICBvbk9wZW5TZXR0aW5ncyxcclxuICBhY3RpdmVDaGF0LFxyXG4gIG9uU2VsZWN0Q2hhdCxcclxufSkgPT4ge1xyXG4gIHJldHVybiAoXHJcbiAgICA8ZGl2IGNsYXNzTmFtZT1cImZsZXggZmxleC1jb2wgaC1mdWxsIHctNzIgYmctZ3JheS04MDAgdGV4dC1ncmF5LTMwMCBwLTNcIj5cclxuICAgICAgey8qIE5ldyBDaGF0IEJ1dHRvbiAqL31cclxuICAgICAgPGJ1dHRvblxyXG4gICAgICAgIG9uQ2xpY2s9e29uTmV3Q2hhdH1cclxuICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgZ2FwLTIgcC0yIG1iLTMgcm91bmRlZC1tZCBiZy1ibHVlLTYwMCB0ZXh0LXdoaXRlIGhvdmVyOmJnLWJsdWUtNzAwIHRyYW5zaXRpb24tY29sb3JzXCJcclxuICAgICAgPlxyXG4gICAgICAgIDxQZW5jaWxTcXVhcmVJY29uIGNsYXNzTmFtZT1cImgtNSB3LTVcIiAvPlxyXG4gICAgICAgIE5ldyBDaGF0XHJcbiAgICAgIDwvYnV0dG9uPlxyXG5cclxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJib3JkZXItYiBib3JkZXItZ3JheS03MDAgbWItM1wiPjwvZGl2PlxyXG5cclxuICAgICAgey8qIEFjdGl2ZSBDaGF0IFNlY3Rpb24gKi99XHJcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleC1zaHJpbmstMFwiPlxyXG4gICAgICAgIDxoMyBjbGFzc05hbWU9XCJ0ZXh0LXhzIGZvbnQtc2VtaWJvbGQgdGV4dC1ncmF5LTQwMCB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXIgcHgtMiBtYi0yXCI+XHJcbiAgICAgICAgICBDdXJyZW50IENvbnZlcnNhdGlvblxyXG4gICAgICAgIDwvaDM+XHJcbiAgICAgICAge2FjdGl2ZUNoYXQgPyAoXHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIGNsYXNzTmFtZT1cInAtMiBtYi0xIHJvdW5kZWQgY3Vyc29yLXBvaW50ZXIgYmctZ3JheS02MDAgYm9yZGVyLWwtNCBib3JkZXItYmx1ZS00MDAgcGwtMyB0cnVuY2F0ZVwiXHJcbiAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IG9uU2VsZWN0Q2hhdChhY3RpdmVDaGF0LmlkKX1cclxuICAgICAgICAgICAgdGl0bGU9e2FjdGl2ZUNoYXQudGl0bGV9XHJcbiAgICAgICAgICA+XHJcbiAgICAgICAgICAgIHthY3RpdmVDaGF0LnRpdGxlID09PSAnTmV3IENoYXQnICYmIGFjdGl2ZUNoYXQubWVzc2FnZXMubGVuZ3RoID09PSAwXHJcbiAgICAgICAgICAgICAgPyA8c3BhbiBjbGFzc05hbWU9XCJpdGFsaWMgdGV4dC1ncmF5LTQwMFwiPldhaXRpbmcgZm9yIGZpcnN0IG1lc3NhZ2UuLi48L3NwYW4+XHJcbiAgICAgICAgICAgICAgOiBhY3RpdmVDaGF0LnRpdGxlXHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICkgOiAoXHJcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInB4LTIgcHktMSB0ZXh0LXNtIHRleHQtZ3JheS01MDBcIj5cclxuICAgICAgICAgICAgQ2xpY2sgXCJOZXcgQ2hhdFwiIHRvIHN0YXJ0IG9yIHNlbGVjdCBhIHBhc3QgY29udmVyc2F0aW9uIGZyb20gXCJBbGwgQ2hhdHNcIi5cclxuICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICl9XHJcbiAgICAgIDwvZGl2PlxyXG5cclxuICAgICAgey8qIE5hdmlnYXRpb24gKi99XHJcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwiZmxleC1zaHJpbmstMCBib3JkZXItdCBib3JkZXItZ3JheS03MDAgcHQtMiBtdC1hdXRvIHNwYWNlLXktMVwiPlxyXG4gICAgICAgIDxidXR0b25cclxuICAgICAgICAgIG9uQ2xpY2s9eygpID0+IG9uTmF2aWdhdGUoJ2hpc3RvcnknKX1cclxuICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCB0ZXh0LWxlZnQgcC0yIHJvdW5kZWQtbWQgaG92ZXI6YmctZ3JheS03MDAgdGV4dC1zbSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMlwiXHJcbiAgICAgICAgPlxyXG4gICAgICAgICAgPENoYXRCdWJibGVMZWZ0UmlnaHRJY29uIGNsYXNzTmFtZT1cImgtNSB3LTVcIiAvPlxyXG4gICAgICAgICAgQWxsIENoYXRzXHJcbiAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgb25DbGljaz17KCkgPT4gb25OYXZpZ2F0ZSgnZG9jdW1lbnRzJyl9XHJcbiAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgdGV4dC1sZWZ0IHAtMiByb3VuZGVkLW1kIGhvdmVyOmJnLWdyYXktNzAwIHRleHQtc20gZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIDxEb2N1bWVudFRleHRJY29uIGNsYXNzTmFtZT1cImgtNSB3LTVcIiAvPlxyXG4gICAgICAgICAgRG9jdW1lbnRzXHJcbiAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgb25DbGljaz17KCkgPT4gb25OYXZpZ2F0ZSgndmlkZW9zJyl9XHJcbiAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgdGV4dC1sZWZ0IHAtMiByb3VuZGVkLW1kIGhvdmVyOmJnLWdyYXktNzAwIHRleHQtc20gZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIDxWaWRlb0NhbWVyYUljb24gY2xhc3NOYW1lPVwiaC01IHctNVwiIC8+XHJcbiAgICAgICAgICBWaWRlb3NcclxuICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICA8YnV0dG9uXHJcbiAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBvbk5hdmlnYXRlKCdhZ2VudHMnKX1cclxuICAgICAgICAgIGNsYXNzTmFtZT1cInctZnVsbCB0ZXh0LWxlZnQgcC0yIHJvdW5kZWQtbWQgaG92ZXI6YmctZ3JheS03MDAgdGV4dC1zbSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMlwiXHJcbiAgICAgICAgPlxyXG4gICAgICAgICAgPFVzZXJHcm91cEljb24gY2xhc3NOYW1lPVwiaC01IHctNVwiIC8+XHJcbiAgICAgICAgICBBZ2VudHMgYXQgV29ya1xyXG4gICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgIDxidXR0b25cclxuICAgICAgICAgIG9uQ2xpY2s9eygpID0+IG9uTmF2aWdhdGUoJ21sJyl9XHJcbiAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgdGV4dC1sZWZ0IHAtMiByb3VuZGVkLW1kIGhvdmVyOmJnLWdyYXktNzAwIHRleHQtc20gZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTJcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIDxBcnJvd3NQb2ludGluZ091dEljb24gY2xhc3NOYW1lPVwiaC01IHctNVwiIC8+XHJcbiAgICAgICAgICBNYWNoaW5lIExlYXJuaW5nXHJcbiAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgb25DbGljaz17b25PcGVuU2V0dGluZ3N9XHJcbiAgICAgICAgICBjbGFzc05hbWU9XCJ3LWZ1bGwgdGV4dC1sZWZ0IHAtMiByb3VuZGVkLW1kIGhvdmVyOmJnLWdyYXktNzAwIHRleHQtc20gZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgbXQtMlwiXHJcbiAgICAgICAgPlxyXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJib3JkZXItYiBib3JkZXItZ3JheS03MDAgbWItM1wiPjwvZGl2PlxyXG4gICAgICAgICAgPENvZ0ljb24gY2xhc3NOYW1lPVwiaC01IHctNVwiIC8+XHJcbiAgICAgICAgICBTZXR0aW5nc1xyXG4gICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICA8L2Rpdj5cclxuICAgIDwvZGl2PlxyXG4gICk7XHJcbn07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBTaWRlYmFyOyJdLCJuYW1lcyI6WyJSZWFjdCIsIkNoYXRIaXN0b3J5V2luZG93IiwiUGVuY2lsU3F1YXJlSWNvbiIsIkNoYXRCdWJibGVMZWZ0UmlnaHRJY29uIiwiVmlkZW9DYW1lcmFJY29uIiwiRG9jdW1lbnRUZXh0SWNvbiIsIlVzZXJHcm91cEljb24iLCJDb2dJY29uIiwiQXJyb3dzUG9pbnRpbmdPdXRJY29uIiwiU2lkZWJhciIsIl9yZWYiLCJjaGF0cyIsIm9uTmV3Q2hhdCIsIm9uTmF2aWdhdGUiLCJvbk9wZW5TZXR0aW5ncyIsImFjdGl2ZUNoYXQiLCJvblNlbGVjdENoYXQiLCJjcmVhdGVFbGVtZW50IiwiY2xhc3NOYW1lIiwib25DbGljayIsImlkIiwidGl0bGUiLCJtZXNzYWdlcyIsImxlbmd0aCJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///./src/shared/components/layout/Sidebar.jsx\n\n}");

/***/ })

},
/******/ function(__webpack_require__) { // webpackRuntimeModules
/******/ /* webpack/runtime/getFullHash */
/******/ (() => {
/******/ 	__webpack_require__.h = () => ("bd9cb991d34ccc8933c1")
/******/ })();
/******/ 
/******/ /* webpack/runtime/jsonp chunk loading */
/******/ (() => {
/******/ 	// no baseURI
/******/ 	
/******/ 	// object to store loaded and loading chunks
/******/ 	// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 	// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 	var installedChunks = __webpack_require__.hmrS_jsonp = __webpack_require__.hmrS_jsonp || {
/******/ 		"main_window": 0
/******/ 	};
/******/ 	
/******/ 	// no chunk on demand loading
/******/ 	
/******/ 	// no prefetching
/******/ 	
/******/ 	// no preloaded
/******/ 	
/******/ 	var currentUpdatedModulesList;
/******/ 	var waitingUpdateResolves = {};
/******/ 	function loadUpdateChunk(chunkId, updatedModulesList) {
/******/ 		currentUpdatedModulesList = updatedModulesList;
/******/ 		return new Promise((resolve, reject) => {
/******/ 			waitingUpdateResolves[chunkId] = resolve;
/******/ 			// start update chunk loading
/******/ 			var url = __webpack_require__.p + __webpack_require__.hu(chunkId);
/******/ 			// create error before stack unwound to get useful stacktrace later
/******/ 			var error = new Error();
/******/ 			var loadingEnded = (event) => {
/******/ 				if(waitingUpdateResolves[chunkId]) {
/******/ 					waitingUpdateResolves[chunkId] = undefined
/******/ 					var errorType = event && (event.type === 'load' ? 'missing' : event.type);
/******/ 					var realSrc = event && event.target && event.target.src;
/******/ 					error.message = 'Loading hot update chunk ' + chunkId + ' failed.\n(' + errorType + ': ' + realSrc + ')';
/******/ 					error.name = 'ChunkLoadError';
/******/ 					error.type = errorType;
/******/ 					error.request = realSrc;
/******/ 					reject(error);
/******/ 				}
/******/ 			};
/******/ 			__webpack_require__.l(url, loadingEnded);
/******/ 		});
/******/ 	}
/******/ 	
/******/ 	self["webpackHotUpdatemy_ai_swiss_knife_v2"] = (chunkId, moreModules, runtime) => {
/******/ 		for(var moduleId in moreModules) {
/******/ 			if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 				currentUpdate[moduleId] = moreModules[moduleId];
/******/ 				if(currentUpdatedModulesList) currentUpdatedModulesList.push(moduleId);
/******/ 			}
/******/ 		}
/******/ 		if(runtime) currentUpdateRuntime.push(runtime);
/******/ 		if(waitingUpdateResolves[chunkId]) {
/******/ 			waitingUpdateResolves[chunkId]();
/******/ 			waitingUpdateResolves[chunkId] = undefined;
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	var currentUpdateChunks;
/******/ 	var currentUpdate;
/******/ 	var currentUpdateRemovedChunks;
/******/ 	var currentUpdateRuntime;
/******/ 	function applyHandler(options) {
/******/ 		if (__webpack_require__.f) delete __webpack_require__.f.jsonpHmr;
/******/ 		currentUpdateChunks = undefined;
/******/ 		function getAffectedModuleEffects(updateModuleId) {
/******/ 			var outdatedModules = [updateModuleId];
/******/ 			var outdatedDependencies = {};
/******/ 	
/******/ 			var queue = outdatedModules.map(function (id) {
/******/ 				return {
/******/ 					chain: [id],
/******/ 					id: id
/******/ 				};
/******/ 			});
/******/ 			while (queue.length > 0) {
/******/ 				var queueItem = queue.pop();
/******/ 				var moduleId = queueItem.id;
/******/ 				var chain = queueItem.chain;
/******/ 				var module = __webpack_require__.c[moduleId];
/******/ 				if (
/******/ 					!module ||
/******/ 					(module.hot._selfAccepted && !module.hot._selfInvalidated)
/******/ 				)
/******/ 					continue;
/******/ 				if (module.hot._selfDeclined) {
/******/ 					return {
/******/ 						type: "self-declined",
/******/ 						chain: chain,
/******/ 						moduleId: moduleId
/******/ 					};
/******/ 				}
/******/ 				if (module.hot._main) {
/******/ 					return {
/******/ 						type: "unaccepted",
/******/ 						chain: chain,
/******/ 						moduleId: moduleId
/******/ 					};
/******/ 				}
/******/ 				for (var i = 0; i < module.parents.length; i++) {
/******/ 					var parentId = module.parents[i];
/******/ 					var parent = __webpack_require__.c[parentId];
/******/ 					if (!parent) continue;
/******/ 					if (parent.hot._declinedDependencies[moduleId]) {
/******/ 						return {
/******/ 							type: "declined",
/******/ 							chain: chain.concat([parentId]),
/******/ 							moduleId: moduleId,
/******/ 							parentId: parentId
/******/ 						};
/******/ 					}
/******/ 					if (outdatedModules.indexOf(parentId) !== -1) continue;
/******/ 					if (parent.hot._acceptedDependencies[moduleId]) {
/******/ 						if (!outdatedDependencies[parentId])
/******/ 							outdatedDependencies[parentId] = [];
/******/ 						addAllToSet(outdatedDependencies[parentId], [moduleId]);
/******/ 						continue;
/******/ 					}
/******/ 					delete outdatedDependencies[parentId];
/******/ 					outdatedModules.push(parentId);
/******/ 					queue.push({
/******/ 						chain: chain.concat([parentId]),
/******/ 						id: parentId
/******/ 					});
/******/ 				}
/******/ 			}
/******/ 	
/******/ 			return {
/******/ 				type: "accepted",
/******/ 				moduleId: updateModuleId,
/******/ 				outdatedModules: outdatedModules,
/******/ 				outdatedDependencies: outdatedDependencies
/******/ 			};
/******/ 		}
/******/ 	
/******/ 		function addAllToSet(a, b) {
/******/ 			for (var i = 0; i < b.length; i++) {
/******/ 				var item = b[i];
/******/ 				if (a.indexOf(item) === -1) a.push(item);
/******/ 			}
/******/ 		}
/******/ 	
/******/ 		// at begin all updates modules are outdated
/******/ 		// the "outdated" status can propagate to parents if they don't accept the children
/******/ 		var outdatedDependencies = {};
/******/ 		var outdatedModules = [];
/******/ 		var appliedUpdate = {};
/******/ 	
/******/ 		var warnUnexpectedRequire = function warnUnexpectedRequire(module) {
/******/ 			console.warn(
/******/ 				"[HMR] unexpected require(" + module.id + ") to disposed module"
/******/ 			);
/******/ 		};
/******/ 	
/******/ 		for (var moduleId in currentUpdate) {
/******/ 			if (__webpack_require__.o(currentUpdate, moduleId)) {
/******/ 				var newModuleFactory = currentUpdate[moduleId];
/******/ 				var result = newModuleFactory
/******/ 					? getAffectedModuleEffects(moduleId)
/******/ 					: {
/******/ 							type: "disposed",
/******/ 							moduleId: moduleId
/******/ 						};
/******/ 				/** @type {Error|false} */
/******/ 				var abortError = false;
/******/ 				var doApply = false;
/******/ 				var doDispose = false;
/******/ 				var chainInfo = "";
/******/ 				if (result.chain) {
/******/ 					chainInfo = "\nUpdate propagation: " + result.chain.join(" -> ");
/******/ 				}
/******/ 				switch (result.type) {
/******/ 					case "self-declined":
/******/ 						if (options.onDeclined) options.onDeclined(result);
/******/ 						if (!options.ignoreDeclined)
/******/ 							abortError = new Error(
/******/ 								"Aborted because of self decline: " +
/******/ 									result.moduleId +
/******/ 									chainInfo
/******/ 							);
/******/ 						break;
/******/ 					case "declined":
/******/ 						if (options.onDeclined) options.onDeclined(result);
/******/ 						if (!options.ignoreDeclined)
/******/ 							abortError = new Error(
/******/ 								"Aborted because of declined dependency: " +
/******/ 									result.moduleId +
/******/ 									" in " +
/******/ 									result.parentId +
/******/ 									chainInfo
/******/ 							);
/******/ 						break;
/******/ 					case "unaccepted":
/******/ 						if (options.onUnaccepted) options.onUnaccepted(result);
/******/ 						if (!options.ignoreUnaccepted)
/******/ 							abortError = new Error(
/******/ 								"Aborted because " + moduleId + " is not accepted" + chainInfo
/******/ 							);
/******/ 						break;
/******/ 					case "accepted":
/******/ 						if (options.onAccepted) options.onAccepted(result);
/******/ 						doApply = true;
/******/ 						break;
/******/ 					case "disposed":
/******/ 						if (options.onDisposed) options.onDisposed(result);
/******/ 						doDispose = true;
/******/ 						break;
/******/ 					default:
/******/ 						throw new Error("Unexception type " + result.type);
/******/ 				}
/******/ 				if (abortError) {
/******/ 					return {
/******/ 						error: abortError
/******/ 					};
/******/ 				}
/******/ 				if (doApply) {
/******/ 					appliedUpdate[moduleId] = newModuleFactory;
/******/ 					addAllToSet(outdatedModules, result.outdatedModules);
/******/ 					for (moduleId in result.outdatedDependencies) {
/******/ 						if (__webpack_require__.o(result.outdatedDependencies, moduleId)) {
/******/ 							if (!outdatedDependencies[moduleId])
/******/ 								outdatedDependencies[moduleId] = [];
/******/ 							addAllToSet(
/******/ 								outdatedDependencies[moduleId],
/******/ 								result.outdatedDependencies[moduleId]
/******/ 							);
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 				if (doDispose) {
/******/ 					addAllToSet(outdatedModules, [result.moduleId]);
/******/ 					appliedUpdate[moduleId] = warnUnexpectedRequire;
/******/ 				}
/******/ 			}
/******/ 		}
/******/ 		currentUpdate = undefined;
/******/ 	
/******/ 		// Store self accepted outdated modules to require them later by the module system
/******/ 		var outdatedSelfAcceptedModules = [];
/******/ 		for (var j = 0; j < outdatedModules.length; j++) {
/******/ 			var outdatedModuleId = outdatedModules[j];
/******/ 			var module = __webpack_require__.c[outdatedModuleId];
/******/ 			if (
/******/ 				module &&
/******/ 				(module.hot._selfAccepted || module.hot._main) &&
/******/ 				// removed self-accepted modules should not be required
/******/ 				appliedUpdate[outdatedModuleId] !== warnUnexpectedRequire &&
/******/ 				// when called invalidate self-accepting is not possible
/******/ 				!module.hot._selfInvalidated
/******/ 			) {
/******/ 				outdatedSelfAcceptedModules.push({
/******/ 					module: outdatedModuleId,
/******/ 					require: module.hot._requireSelf,
/******/ 					errorHandler: module.hot._selfAccepted
/******/ 				});
/******/ 			}
/******/ 		}
/******/ 	
/******/ 		var moduleOutdatedDependencies;
/******/ 	
/******/ 		return {
/******/ 			dispose: function () {
/******/ 				currentUpdateRemovedChunks.forEach(function (chunkId) {
/******/ 					delete installedChunks[chunkId];
/******/ 				});
/******/ 				currentUpdateRemovedChunks = undefined;
/******/ 	
/******/ 				var idx;
/******/ 				var queue = outdatedModules.slice();
/******/ 				while (queue.length > 0) {
/******/ 					var moduleId = queue.pop();
/******/ 					var module = __webpack_require__.c[moduleId];
/******/ 					if (!module) continue;
/******/ 	
/******/ 					var data = {};
/******/ 	
/******/ 					// Call dispose handlers
/******/ 					var disposeHandlers = module.hot._disposeHandlers;
/******/ 					for (j = 0; j < disposeHandlers.length; j++) {
/******/ 						disposeHandlers[j].call(null, data);
/******/ 					}
/******/ 					__webpack_require__.hmrD[moduleId] = data;
/******/ 	
/******/ 					// disable module (this disables requires from this module)
/******/ 					module.hot.active = false;
/******/ 	
/******/ 					// remove module from cache
/******/ 					delete __webpack_require__.c[moduleId];
/******/ 	
/******/ 					// when disposing there is no need to call dispose handler
/******/ 					delete outdatedDependencies[moduleId];
/******/ 	
/******/ 					// remove "parents" references from all children
/******/ 					for (j = 0; j < module.children.length; j++) {
/******/ 						var child = __webpack_require__.c[module.children[j]];
/******/ 						if (!child) continue;
/******/ 						idx = child.parents.indexOf(moduleId);
/******/ 						if (idx >= 0) {
/******/ 							child.parents.splice(idx, 1);
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 	
/******/ 				// remove outdated dependency from module children
/******/ 				var dependency;
/******/ 				for (var outdatedModuleId in outdatedDependencies) {
/******/ 					if (__webpack_require__.o(outdatedDependencies, outdatedModuleId)) {
/******/ 						module = __webpack_require__.c[outdatedModuleId];
/******/ 						if (module) {
/******/ 							moduleOutdatedDependencies =
/******/ 								outdatedDependencies[outdatedModuleId];
/******/ 							for (j = 0; j < moduleOutdatedDependencies.length; j++) {
/******/ 								dependency = moduleOutdatedDependencies[j];
/******/ 								idx = module.children.indexOf(dependency);
/******/ 								if (idx >= 0) module.children.splice(idx, 1);
/******/ 							}
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 			},
/******/ 			apply: function (reportError) {
/******/ 				var acceptPromises = [];
/******/ 				// insert new code
/******/ 				for (var updateModuleId in appliedUpdate) {
/******/ 					if (__webpack_require__.o(appliedUpdate, updateModuleId)) {
/******/ 						__webpack_require__.m[updateModuleId] = appliedUpdate[updateModuleId];
/******/ 					}
/******/ 				}
/******/ 	
/******/ 				// run new runtime modules
/******/ 				for (var i = 0; i < currentUpdateRuntime.length; i++) {
/******/ 					currentUpdateRuntime[i](__webpack_require__);
/******/ 				}
/******/ 	
/******/ 				// call accept handlers
/******/ 				for (var outdatedModuleId in outdatedDependencies) {
/******/ 					if (__webpack_require__.o(outdatedDependencies, outdatedModuleId)) {
/******/ 						var module = __webpack_require__.c[outdatedModuleId];
/******/ 						if (module) {
/******/ 							moduleOutdatedDependencies =
/******/ 								outdatedDependencies[outdatedModuleId];
/******/ 							var callbacks = [];
/******/ 							var errorHandlers = [];
/******/ 							var dependenciesForCallbacks = [];
/******/ 							for (var j = 0; j < moduleOutdatedDependencies.length; j++) {
/******/ 								var dependency = moduleOutdatedDependencies[j];
/******/ 								var acceptCallback =
/******/ 									module.hot._acceptedDependencies[dependency];
/******/ 								var errorHandler =
/******/ 									module.hot._acceptedErrorHandlers[dependency];
/******/ 								if (acceptCallback) {
/******/ 									if (callbacks.indexOf(acceptCallback) !== -1) continue;
/******/ 									callbacks.push(acceptCallback);
/******/ 									errorHandlers.push(errorHandler);
/******/ 									dependenciesForCallbacks.push(dependency);
/******/ 								}
/******/ 							}
/******/ 							for (var k = 0; k < callbacks.length; k++) {
/******/ 								var result;
/******/ 								try {
/******/ 									result = callbacks[k].call(null, moduleOutdatedDependencies);
/******/ 								} catch (err) {
/******/ 									if (typeof errorHandlers[k] === "function") {
/******/ 										try {
/******/ 											errorHandlers[k](err, {
/******/ 												moduleId: outdatedModuleId,
/******/ 												dependencyId: dependenciesForCallbacks[k]
/******/ 											});
/******/ 										} catch (err2) {
/******/ 											if (options.onErrored) {
/******/ 												options.onErrored({
/******/ 													type: "accept-error-handler-errored",
/******/ 													moduleId: outdatedModuleId,
/******/ 													dependencyId: dependenciesForCallbacks[k],
/******/ 													error: err2,
/******/ 													originalError: err
/******/ 												});
/******/ 											}
/******/ 											if (!options.ignoreErrored) {
/******/ 												reportError(err2);
/******/ 												reportError(err);
/******/ 											}
/******/ 										}
/******/ 									} else {
/******/ 										if (options.onErrored) {
/******/ 											options.onErrored({
/******/ 												type: "accept-errored",
/******/ 												moduleId: outdatedModuleId,
/******/ 												dependencyId: dependenciesForCallbacks[k],
/******/ 												error: err
/******/ 											});
/******/ 										}
/******/ 										if (!options.ignoreErrored) {
/******/ 											reportError(err);
/******/ 										}
/******/ 									}
/******/ 								}
/******/ 								if (result && typeof result.then === "function") {
/******/ 									acceptPromises.push(result);
/******/ 								}
/******/ 							}
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 	
/******/ 				var onAccepted = function () {
/******/ 					// Load self accepted modules
/******/ 					for (var o = 0; o < outdatedSelfAcceptedModules.length; o++) {
/******/ 						var item = outdatedSelfAcceptedModules[o];
/******/ 						var moduleId = item.module;
/******/ 						try {
/******/ 							item.require(moduleId);
/******/ 						} catch (err) {
/******/ 							if (typeof item.errorHandler === "function") {
/******/ 								try {
/******/ 									item.errorHandler(err, {
/******/ 										moduleId: moduleId,
/******/ 										module: __webpack_require__.c[moduleId]
/******/ 									});
/******/ 								} catch (err1) {
/******/ 									if (options.onErrored) {
/******/ 										options.onErrored({
/******/ 											type: "self-accept-error-handler-errored",
/******/ 											moduleId: moduleId,
/******/ 											error: err1,
/******/ 											originalError: err
/******/ 										});
/******/ 									}
/******/ 									if (!options.ignoreErrored) {
/******/ 										reportError(err1);
/******/ 										reportError(err);
/******/ 									}
/******/ 								}
/******/ 							} else {
/******/ 								if (options.onErrored) {
/******/ 									options.onErrored({
/******/ 										type: "self-accept-errored",
/******/ 										moduleId: moduleId,
/******/ 										error: err
/******/ 									});
/******/ 								}
/******/ 								if (!options.ignoreErrored) {
/******/ 									reportError(err);
/******/ 								}
/******/ 							}
/******/ 						}
/******/ 					}
/******/ 				};
/******/ 	
/******/ 				return Promise.all(acceptPromises)
/******/ 					.then(onAccepted)
/******/ 					.then(function () {
/******/ 						return outdatedModules;
/******/ 					});
/******/ 			}
/******/ 		};
/******/ 	}
/******/ 	__webpack_require__.hmrI.jsonp = function (moduleId, applyHandlers) {
/******/ 		if (!currentUpdate) {
/******/ 			currentUpdate = {};
/******/ 			currentUpdateRuntime = [];
/******/ 			currentUpdateRemovedChunks = [];
/******/ 			applyHandlers.push(applyHandler);
/******/ 		}
/******/ 		if (!__webpack_require__.o(currentUpdate, moduleId)) {
/******/ 			currentUpdate[moduleId] = __webpack_require__.m[moduleId];
/******/ 		}
/******/ 	};
/******/ 	__webpack_require__.hmrC.jsonp = function (
/******/ 		chunkIds,
/******/ 		removedChunks,
/******/ 		removedModules,
/******/ 		promises,
/******/ 		applyHandlers,
/******/ 		updatedModulesList
/******/ 	) {
/******/ 		applyHandlers.push(applyHandler);
/******/ 		currentUpdateChunks = {};
/******/ 		currentUpdateRemovedChunks = removedChunks;
/******/ 		currentUpdate = removedModules.reduce(function (obj, key) {
/******/ 			obj[key] = false;
/******/ 			return obj;
/******/ 		}, {});
/******/ 		currentUpdateRuntime = [];
/******/ 		chunkIds.forEach(function (chunkId) {
/******/ 			if (
/******/ 				__webpack_require__.o(installedChunks, chunkId) &&
/******/ 				installedChunks[chunkId] !== undefined
/******/ 			) {
/******/ 				promises.push(loadUpdateChunk(chunkId, updatedModulesList));
/******/ 				currentUpdateChunks[chunkId] = true;
/******/ 			} else {
/******/ 				currentUpdateChunks[chunkId] = false;
/******/ 			}
/******/ 		});
/******/ 		if (__webpack_require__.f) {
/******/ 			__webpack_require__.f.jsonpHmr = function (chunkId, promises) {
/******/ 				if (
/******/ 					currentUpdateChunks &&
/******/ 					__webpack_require__.o(currentUpdateChunks, chunkId) &&
/******/ 					!currentUpdateChunks[chunkId]
/******/ 				) {
/******/ 					promises.push(loadUpdateChunk(chunkId));
/******/ 					currentUpdateChunks[chunkId] = true;
/******/ 				}
/******/ 			};
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	__webpack_require__.hmrM = () => {
/******/ 		if (typeof fetch === "undefined") throw new Error("No browser support: need fetch API");
/******/ 		return fetch(__webpack_require__.p + __webpack_require__.hmrF()).then((response) => {
/******/ 			if(response.status === 404) return; // no update available
/******/ 			if(!response.ok) throw new Error("Failed to fetch update manifest " + response.statusText);
/******/ 			return response.json();
/******/ 		});
/******/ 	};
/******/ 	
/******/ 	// no on chunks loaded
/******/ 	
/******/ 	// no jsonp function
/******/ })();
/******/ 
/******/ }
);