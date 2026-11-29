import {Composition, Still} from 'remotion';
import {Edit, editDuration} from './Edit';
import {Thumbnail} from './Thumbnail';

// Change editId in defaultProps (or pass --props) to render another video.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Vertical"
        component={Edit}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{editId: 'hazem-beach'}}
        calculateMetadata={({props}) => ({durationInFrames: editDuration(props.editId, 30)})}
      />
      <Composition
        id="Square"
        component={Edit}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{editId: 'hazem-beach'}}
        calculateMetadata={({props}) => ({durationInFrames: editDuration(props.editId, 30)})}
      />
      <Still id="Thumbnail" component={Thumbnail} width={1080} height={1920} defaultProps={{editId: 'hazem-beach'}} />
    </>
  );
};
