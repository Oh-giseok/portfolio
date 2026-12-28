// 상세 페이지 '사용 기술' 칩의 로고. Simple Icons(CC0, https://simpleicons.org)의 SVG에 브랜드 색을 넣었다
// 로고가 없는 기술(CatBoost, OpenAI, AGENTS.md 등)은 글자만 보여 준다
import cssLogo from '../assets/logos/css.svg'
import dockerLogo from '../assets/logos/docker.svg'
import fastapiLogo from '../assets/logos/fastapi.svg'
import flaskLogo from '../assets/logos/flask.svg'
import googletagmanagerLogo from '../assets/logos/googletagmanager.svg'
import gunicornLogo from '../assets/logos/gunicorn.svg'
import html5Logo from '../assets/logos/html5.svg'
import javascriptLogo from '../assets/logos/javascript.svg'
import jinjaLogo from '../assets/logos/jinja.svg'
import jqueryLogo from '../assets/logos/jquery.svg'
import muiLogo from '../assets/logos/mui.svg'
import pandasLogo from '../assets/logos/pandas.svg'
import postgresqlLogo from '../assets/logos/postgresql.svg'
import pytestLogo from '../assets/logos/pytest.svg'
import pythonLogo from '../assets/logos/python.svg'
import railwayLogo from '../assets/logos/railway.svg'
import reactLogo from '../assets/logos/react.svg'
import renderLogo from '../assets/logos/render.svg'
import sassLogo from '../assets/logos/sass.svg'
import socketIOLogo from '../assets/logos/socketdotio.svg'
import sqlalchemyLogo from '../assets/logos/sqlalchemy.svg'
import sqliteLogo from '../assets/logos/sqlite.svg'
import streamlitLogo from '../assets/logos/streamlit.svg'
import supabaseLogo from '../assets/logos/supabase.svg'
import swiperLogo from '../assets/logos/swiper.svg'
import tailwindcssLogo from '../assets/logos/tailwindcss.svg'
import typescriptLogo from '../assets/logos/typescript.svg'
import uvLogo from '../assets/logos/uv.svg'
import vercelLogo from '../assets/logos/vercel.svg'
import viteLogo from '../assets/logos/vite.svg'
import vitestLogo from '../assets/logos/vitest.svg'
import vueJsLogo from '../assets/logos/vuedotjs.svg'

/** projects.json의 stack 문장 → 로고 주소 */
export const stackLogos: Record<string, string> = {
  Flask: flaskLogo,
  Jinja: jinjaLogo,
  JavaScript: javascriptLogo,
  SQLAlchemy: sqlalchemyLogo,
  'Flask-SocketIO': socketIOLogo,
  PostgreSQL: postgresqlLogo,
  'Supabase Storage': supabaseLogo,
  Render: renderLogo,
  Python: pythonLogo,
  Streamlit: streamlitLogo,
  pandas: pandasLogo,
  SQLite: sqliteLogo,
  HTML·CSS: html5Logo,
  HTML: html5Logo,
  CSS: cssLogo,
  gunicorn: gunicornLogo,
  'React 19': reactLogo,
  TypeScript: typescriptLogo,
  MUI: muiLogo,
  Vite: viteLogo,
  Swiper: swiperLogo,
  FastAPI: fastapiLogo,
  Docker: dockerLogo,
  Vercel: vercelLogo,
  Railway: railwayLogo,
  'Tailwind CSS v4': tailwindcssLogo,
  Vitest: vitestLogo,
  uv: uvLogo,
  pytest: pytestLogo,
  'Sass(SCSS)': sassLogo,
  jQuery: jqueryLogo,
  'Vue.js': vueJsLogo,
  'GTM · GA4': googletagmanagerLogo,
}
