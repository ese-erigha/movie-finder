import React, { useState } from 'react';
import Actor from 'components/movie/Actor';
import { Personnel } from 'types';

type Props = {
  actors: Personnel[];
};

const COLLAPSED_CAST_COUNT = 8;

const Cast = ({ actors }: Props) => {
  const [showAll, setShowAll] = useState(false);
  const actorsToShow = showAll ? actors : actors.slice(0, COLLAPSED_CAST_COUNT);

  return (
    <section className="movie-cast">
      <div className="section-heading">
        <h3 className="list-title">Actors</h3>
        <label className="cast-toggle" htmlFor="show-all">
          <input
            onChange={() => setShowAll(!showAll)}
            checked={showAll}
            type="checkbox"
            id="show-all"
          />
          Show all
        </label>
      </div>
      <div data-testid="actor-list" className="movie-cast__list">
        {actorsToShow.map((actor) => (
          <Actor key={`${actor.id}${actor.character}`} {...actor} />
        ))}
      </div>
    </section>
  );
};
export default Cast;
