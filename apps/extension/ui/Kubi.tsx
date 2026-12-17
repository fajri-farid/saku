import hello from '../assets/kubi/hello.svg?inline';
import loading from '../assets/kubi/loading.svg?inline';
import waiting from '../assets/kubi/waiting.svg?inline';
import blocked from '../assets/kubi/blocked.svg?inline';
import searching from '../assets/kubi/no-results.svg?inline';
import success from '../assets/kubi/success.svg?inline';

const poses = { hello, loading, waiting, blocked, searching, success };

export function Kubi({ pose }: { pose: keyof typeof poses }) {
  return <img className="kubi" alt="" draggable={false} src={poses[pose]}
    onError={event => { event.currentTarget.hidden = true; }} />;
}
