import { Link } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'
import './ProgramsPage.css'

const groups = [
  {
    eyebrow: 'Boys · Torah · Shabbos',
    title: 'Growing through Torah',
    image: '/programs/learning-circle.jpg',
    programs: [
      { name: 'Binareinu Night Seder', audience: 'Boys · 4th–8th grade', time: 'Sunday–Thursday · 7:30–8:00 PM', text: 'Rebbeim lead grade-level groups with time for chavrusa learning and review. Boys build friendships as they learn together.', image: '/programs/learning-circle.jpg' },
      { name: 'Siyumim & Siyum Hashanah', audience: 'Night Seder participants', time: 'Throughout the year', text: 'Boys celebrate their accomplishments with regular Shas Mishnayos siyumim and an end-of-year siyum and seudah together with their fathers and Rebbeim.', image: '/programs/chavrusa.jpg' },
      { name: 'The Rav’s Boys’ Programs', audience: 'Boys · 6th–8th grade', time: 'Shabbos afternoon & Motzaei Shabbos', text: 'A Shabbos-afternoon address and shiur, Motzaei Shabbos farhers, and Mishnayos Ba’al Peh give boys a meaningful and uplifting Shabbos rhythm.', image: '/programs/rav-and-bochurim.jpg' },
      { name: '4th Grade & Leil Shavuos', audience: 'Boys · 4th–8th grade', time: 'Weekly and Yom Tov programming', text: 'Learning, chavrusos, and sports help fourth graders connect. On Leil Shavuos, every age has a thoughtfully structured night of learning.', image: '/programs/learning-circle.jpg' },
      { name: 'Binareinu Mesivta', audience: 'Bochurim · 8th grade and up', time: 'Year-round', text: 'Masechtos Ba’al Peh and Erev Shabbos learning give older bochurim the chance to own their learning and use precious pre-Shabbos time with purpose.', image: '/programs/chavrusa.jpg' },
      { name: 'Chaburas Shabbos', audience: 'Boys · 3rd grade and up', time: 'Shabbos morning and afternoon', text: 'Bochurim chaburos, Parsha chaburos, and Marbeh Chaim create a natural, happy path into Shabbos through learning, refreshments, and connection.', image: '/programs/rav-and-bochurim.jpg' },
    ],
  },
  {
    eyebrow: 'Yom Tov · Family · Community',
    title: 'Making every day count',
    image: '/programs/rav-and-bochurim.jpg',
    programs: [
      { name: 'Rabbi Fendel’s Programs', audience: 'Children and families', time: 'Yom Tov, winter, and summer', text: 'These school-break programs include Greater Adventure South, Chanukah and Purim events, and midwinter activities.', image: '/programs/rav-and-bochurim.jpg' },
      { name: 'Avos U’bonim & Dor L’Dor', audience: 'Fathers and children', time: 'Seasonal', text: 'Dedicated father-and-child learning opportunities throughout the year, with shiurim, refreshments, raffles, and memorable finales.', image: '/programs/chavrusa.jpg' },
      { name: 'Neileich Libraries', audience: 'Children and families', time: 'Weekly at neighborhood locations', text: 'Families can borrow books, comics, and USB resources from neighborhood libraries.', image: '/programs/library-brochure.jpg', imagePosition: 'center bottom' },
      { name: 'Chol Hamoed Trips', audience: '4th grade through high school', time: 'Chol Hamoed', text: 'Rotating outings with separate boys’ and girls’ shifts, busing, and opportunities for parents to participate as chaperones.', image: '/programs/basketball.jpg' },
      { name: 'Chanoch L’naar', audience: 'Parents', time: 'Annual Tamuz lecture series', text: 'A high-level chinuch lecture series that alternates yearly between men’s and women’s programming, featuring carefully chosen speakers.', image: '/programs/chavrusa.jpg' },
      { name: 'Commons Comments', audience: 'The neighborhood', time: 'Weekly newsletter', text: 'A community update that keeps neighbors connected to Simchos, services, and other important local information.', image: '/programs/rav-and-bochurim.jpg' },
    ],
  },
  {
    eyebrow: 'Girls · Chessed · Connection',
    title: 'Building confidence and community',
    programs: [
      { name: 'Hearts & Palms', audience: 'Girls · 6th–10th grade', time: 'Weekly chessed', text: 'Girls offer practical help to new mothers and families with young children.', logo: '/programs/logos/hearts-and-palms.webp' },
      { name: 'Girls’ Homework Clubs', audience: 'Girls · 1st–5th grade', time: 'Monday–Wednesday evenings', text: 'High school girls help younger girls with homework in a friendly group setting.', logo: '/programs/logos/homework-clubs.webp' },
      { name: 'Camp after Camp', audience: 'Neighborhood girls', time: 'End-of-summer days', text: 'A professionally run day camp turns the days before school into an exciting, wholesome experience of crafts, activities, trips, and friendship.', logo: '/programs/logos/camp-colos.webp' },
      { name: 'Girls’ Production', audience: 'Girls of all ages', time: 'Chol Hamoed Succos', text: 'Girls can take part in a professionally written and directed production through acting, dance, props, costumes, or choir.', logo: '/programs/logos/girls-production.webp' },
      { name: 'Bnos', audience: 'Girls · Succos–Shavuos', time: 'Every Shabbos · 2:30–3:30 PM', text: 'Girls spend Shabbos afternoons together in neighborhood homes with stories, games, contests, and nosh.', logo: '/programs/logos/bnos.webp' },
      { name: 'Girls’ Basketball', audience: 'Girls · 7th–8th grade and high school', time: 'Weekly', text: 'A welcoming weekly basketball program that builds friendships, encourages fitness, and creates a positive social outlet.', logo: '/programs/logos/hoops.webp' },
    ],
  },
]

function ProgramCard({ program }) {
  return (
    <article className="program-card">
      <img
        className={program.logo ? 'program-card-logo' : undefined}
        src={program.logo ?? program.image}
        alt=""
        loading="lazy"
        style={{ objectPosition: program.imagePosition }}
      />
      <div className="program-card-body">
        <p className="program-card-audience">{program.audience}</p>
        <h3>{program.name}</h3>
        <p className="program-card-time">{program.time}</p>
        <p>{program.text}</p>
      </div>
    </article>
  )
}

export default function ProgramsPage() {
  return (
    <div className="marketing">
      <MarketingIntro label="Our programs" title="Programs for children and families">
        Torah learning, chessed, and activities throughout the year.
      </MarketingIntro>
      {groups.map((group, index) => (
        <section className={`program-section ${index % 2 ? 'program-section-tint' : ''}`} key={group.title}>
          <div className="container">
            <header className="program-section-heading">
              <div>
                <p>{group.eyebrow}</p>
                <h2>{group.title}</h2>
              </div>
              {group.image && <img src={group.image} alt="Neileich programs in action" />}
            </header>
            <div className="program-card-grid">
              {group.programs.map((program) => <ProgramCard program={program} key={program.name} />)}
            </div>
          </div>
        </section>
      ))}
      <section className="programs-page-cta">
        <div className="container">
          <h2>There’s a place for every child.</h2>
          <p>For program questions, registration, and the most current details, please get in touch with Neileich.</p>
          <Link to="/contact" className="btn btn-primary">Contact Neileich</Link>
        </div>
      </section>
    </div>
  )
}
