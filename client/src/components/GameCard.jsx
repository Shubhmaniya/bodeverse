import { Link } from 'react-router-dom';

function GameCard({ icon, title, description, players, path, href, status }) {
  const isAvailable = status === 'available';

  return (
    <div className="col-lg-3 col-md-6 col-sm-12 mb-4">
      <div className="game-card-custom shadow-lg">
        <div>
          <div className="game-card-icon-wrap">{icon}</div>
          <h4 className="game-card-title">{title}</h4>
          <p className="game-card-desc">{description}</p>
        </div>

        <div>
          <div className="game-badge-players">
            <span>👥</span> {players}
          </div>
          <div>
            {isAvailable ? (
              href ? (
                <a href={href} className="btn btn-game-play">
                  Play Now
                </a>
              ) : (
                <Link to={path} className="btn btn-game-play">
                  Play Now
                </Link>
              )
            ) : (
              <Link to={path} className="btn btn-game-disabled">
                Coming Soon
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameCard;
