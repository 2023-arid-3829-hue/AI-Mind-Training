import React from "react";
import { bestScoreKey, readStorage } from '../../lib/gameStorage.js';

function ChoiceGroup({ setting, value, onChange }) {
  return (
    <fieldset>
      <legend>{setting.label}</legend>
      <div className="choices">
        {setting.options.map(option => (
          <label className="choice" key={option.value}>
            <input
              type="radio"
              name={setting.key}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(setting.key, option.value)}
            />
            <span className="choice-icon" aria-hidden="true">
              {option.icon}
            </span>
            <strong>{option.title}</strong>
            <small>{option.description}</small>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function SetupScreen({ game, config, onConfigChange, onStart }) {
  const best = Number(readStorage(bestScoreKey(game, config), 0)) || 0;
  const SetupInfo = game.SetupInfo;

  return (
    <main className="layout setup">
      <section>
        {game.setupBadge && <span className="eyebrow">{game.setupBadge}</span>}
        <h1>{game.title}</h1>
        <p className="subtitle">{game.setupDescription}</p>
        <SetupInfo config={config} best={best} />
        {game.setupFooter && <p className="footnote">{game.setupFooter}</p>}
      </section>
      <form
        className="settings-form"
        onSubmit={(event) => {
          event.preventDefault();
          onStart();
        }}
      >
        {game.settings.map(setting => (
          <ChoiceGroup
            key={setting.key}
            setting={setting}
            value={config[setting.key]}
            onChange={onConfigChange}
          />
        ))}
        <button className="button primary" type="submit">
          START GAME &nbsp;→
        </button>
      </form>
    </main>
  );
}
