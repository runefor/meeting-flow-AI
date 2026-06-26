import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import CreateMeeting from './pages/CreateMeeting.jsx';
import Meetings from './pages/Meetings.jsx';
import MeetingDetail from './pages/MeetingDetail.jsx';
import ActionItems from './pages/ActionItems.jsx';
export const PAGES = {
  Home,
  create: CreateMeeting,
  meetings: Meetings,
  'meetings/:id': MeetingDetail,
  'action-items': ActionItems,
};
export const ADMINS = {};
export const PRIVATE_PAGES = {};
export const pagesConfig = {
  privatePages: PRIVATE_PAGES,
  mainPage: 'Home',
  Pages: PAGES,
  Layout: Layout,
  Admins: ADMINS,
  adminMainPage: '',
  AdminLayout: null,
};